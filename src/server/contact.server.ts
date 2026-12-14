import "@tanstack/react-start/server-only";

import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import nodemailer from "nodemailer";
import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";
import { BUSINESS } from "@/lib/business";
import type {
  ContactChallenge,
  ContactSubmission,
  ContactSubmitResult,
} from "@/lib/contact-schema";

const CHALLENGE_TTL_MS = 15 * 60 * 1000;
const MIN_FILL_TIME_MS = 2_500;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_SUBMISSIONS = 5;

type ChallengePayload = {
  v: 1;
  a: number;
  b: number;
  operation: "+" | "-";
  iat: number;
  exp: number;
  nonce: string;
};

type VerifyChallengeOptions = {
  token: string;
  answer: string;
  secret?: string;
  now?: number;
};

type ChallengeVerification =
  | { ok: true }
  | { ok: false; reason: "invalid" | "expired" | "too-fast" | "wrong-answer" | "replayed" };

let developmentChallengeSecret: string | undefined;
const usedChallengeNonces = new Map<string, number>();
const rateLimitBuckets = new Map<string, number[]>();

function getChallengeSecret() {
  const configuredSecret = process.env["CONTACT_FORM_SECRET"]?.trim();
  if (configuredSecret) return configuredSecret;

  if (process.env["NODE_ENV"] === "production") {
    throw new Error("CONTACT_FORM_SECRET must be configured in production");
  }

  developmentChallengeSecret ??= randomBytes(32).toString("base64url");
  return developmentChallengeSecret;
}

function signPayload(encodedPayload: string, secret: string) {
  return createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

function signaturesMatch(received: string, expected: string) {
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  return (
    receivedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(receivedBuffer, expectedBuffer)
  );
}

function cleanupUsedChallenges(now: number) {
  for (const [nonce, expiresAt] of usedChallengeNonces) {
    if (expiresAt <= now) usedChallengeNonces.delete(nonce);
  }
}

function consumeChallengeNonce(nonce: string, expiresAt: number, now: number) {
  cleanupUsedChallenges(now);
  if (usedChallengeNonces.has(nonce)) return false;
  usedChallengeNonces.set(nonce, expiresAt);
  return true;
}

function isChallengePayload(value: unknown): value is ChallengePayload {
  if (!value || typeof value !== "object") return false;
  const payload = value as Partial<ChallengePayload>;
  return (
    payload.v === 1 &&
    Number.isInteger(payload.a) &&
    Number.isInteger(payload.b) &&
    payload.a! >= 0 &&
    payload.a! <= 99 &&
    payload.b! >= 0 &&
    payload.b! <= 99 &&
    (payload.operation === "+" || payload.operation === "-") &&
    Number.isFinite(payload.iat) &&
    Number.isFinite(payload.exp) &&
    typeof payload.nonce === "string" &&
    payload.nonce.length >= 16 &&
    payload.nonce.length <= 128
  );
}

export function createContactChallenge(
  options: { secret?: string; now?: number } = {},
): ContactChallenge {
  const now = options.now ?? Date.now();
  const secret = options.secret ?? getChallengeSecret();
  const operation = randomInt(0, 2) === 0 ? "+" : "-";
  let a = randomInt(3, 20);
  let b = randomInt(2, 16);

  if (operation === "-" && b > a) [a, b] = [b, a];

  const payload: ChallengePayload = {
    v: 1,
    a,
    b,
    operation,
    iat: now,
    exp: now + CHALLENGE_TTL_MS,
    nonce: randomBytes(24).toString("base64url"),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(encodedPayload, secret);

  return {
    a,
    b,
    operation,
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(payload.exp).toISOString(),
  };
}

export function verifyContactChallenge(options: VerifyChallengeOptions): ChallengeVerification {
  const now = options.now ?? Date.now();
  const secret = options.secret ?? getChallengeSecret();
  const [encodedPayload, signature, extra] = options.token.split(".");
  if (!encodedPayload || !signature || extra !== undefined) return { ok: false, reason: "invalid" };

  const expectedSignature = signPayload(encodedPayload, secret);
  if (!signaturesMatch(signature, expectedSignature)) return { ok: false, reason: "invalid" };

  let payload: unknown;
  try {
    payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
  } catch {
    return { ok: false, reason: "invalid" };
  }

  if (!isChallengePayload(payload)) return { ok: false, reason: "invalid" };
  if (payload.exp !== payload.iat + CHALLENGE_TTL_MS) return { ok: false, reason: "invalid" };
  if (payload.iat - now > 30_000) return { ok: false, reason: "invalid" };
  if (now > payload.exp) return { ok: false, reason: "expired" };
  if (now - payload.iat < MIN_FILL_TIME_MS) return { ok: false, reason: "too-fast" };

  const expectedAnswer = payload.operation === "+" ? payload.a + payload.b : payload.a - payload.b;
  const answerIsNumeric = /^\d{1,3}$/.test(options.answer);
  const receivedAnswer = answerIsNumeric ? Number.parseInt(options.answer, 10) : Number.NaN;
  const answerIsCorrect = Number.isInteger(receivedAnswer) && receivedAnswer === expectedAnswer;

  if (!consumeChallengeNonce(payload.nonce, payload.exp, now)) {
    return { ok: false, reason: "replayed" };
  }

  if (!answerIsCorrect) return { ok: false, reason: "wrong-answer" };
  return { ok: true };
}

export function consumeRateLimit(
  key: string,
  options: { limit?: number; windowMs?: number; now?: number } = {},
) {
  const now = options.now ?? Date.now();
  const limit = options.limit ?? RATE_LIMIT_MAX_SUBMISSIONS;
  const windowMs = options.windowMs ?? RATE_LIMIT_WINDOW_MS;
  const timestamps = (rateLimitBuckets.get(key) ?? []).filter(
    (timestamp) => now - timestamp < windowMs,
  );

  if (timestamps.length >= limit) {
    rateLimitBuckets.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  rateLimitBuckets.set(key, timestamps);
  return true;
}

function getRequestContextForMetadata() {
  try {
    const trustProxy = process.env["TRUST_PROXY"] === "true";
    return {
      ip: getRequestIP({ xForwardedFor: trustProxy }) ?? "unknown",
      userAgent: getRequestHeader("user-agent") ?? "unknown",
    };
  } catch {
    return { ip: "unknown", userAgent: "unknown" };
  }
}

function resolveSmtpConfig() {
  const host = process.env["SMTP_HOST"]?.trim() || "mail.effercomercio.com.br";
  const user = process.env["SMTP_USER"]?.trim() || "site@effercomercio.com.br";
  const pass = process.env["SMTP_PASS"];
  const port = Number.parseInt(process.env["SMTP_PORT"]?.trim() || "465", 10);
  const recipient = process.env["CONTACT_FORM_RECIPIENT"]?.trim() || BUSINESS.email;
  const secure = process.env["SMTP_SECURE"] ? process.env["SMTP_SECURE"] === "true" : port === 465;

  if (!pass) throw new Error("SMTP_PASS is not configured");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT is invalid");
  }

  return { host, user, pass, port, recipient, secure };
}

export function buildContactEmail(
  submission: ContactSubmission,
  options: { recipient: string; from: string; ip?: string; userAgent?: string },
) {
  return {
    from: `Site Effer Comércio <${options.from}>`,
    to: options.recipient,
    replyTo: submission.email,
    subject: "Novo contato pelo site",
    text: [
      "Nova mensagem enviada pelo formulário de contato do site.",
      "",
      `E-mail do cliente: ${submission.email}`,
      "",
      "Mensagem:",
      submission.message,
      "",
      `Data de envio: ${new Date().toISOString()}`,
      `IP: ${options.ip ?? "unknown"}`,
      `User-Agent: ${options.userAgent ?? "unknown"}`,
    ].join("\n"),
  };
}

type ContactMailTransport = {
  sendMail: (message: ReturnType<typeof buildContactEmail>) => Promise<unknown>;
};

export async function sendContactEmail(
  submission: ContactSubmission,
  metadata: { ip: string; userAgent: string },
  transport?: ContactMailTransport,
) {
  const config = resolveSmtpConfig();
  const transporter =
    transport ??
    nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass: config.pass,
      },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

  await transporter.sendMail(
    buildContactEmail(submission, {
      recipient: config.recipient,
      from: config.user,
      ip: metadata.ip,
      userAgent: metadata.userAgent,
    }),
  );
}

export async function processContactSubmission(
  submission: ContactSubmission,
): Promise<ContactSubmitResult> {
  if (submission.honeypot.trim().length > 0) {
    return {
      ok: true,
      code: "sent",
      message: "Mensagem enviada.",
    };
  }

  const metadata = getRequestContextForMetadata();
  if (!consumeRateLimit(`contact:${metadata.ip}`)) {
    return {
      ok: false,
      code: "rate-limited",
      message: "Muitas mensagens foram enviadas. Tente novamente mais tarde ou use o WhatsApp.",
    };
  }

  const verification = verifyContactChallenge({
    token: submission.challengeToken,
    answer: submission.challengeAnswer,
  });

  if (!verification.ok) {
    const responses = {
      invalid: {
        code: "invalid-challenge" as const,
        message: "Verificação anti-spam inválida. Tente novamente.",
      },
      expired: {
        code: "expired" as const,
        message: "A verificação expirou. Resolva o novo cálculo e envie novamente.",
      },
      "too-fast": {
        code: "too-fast" as const,
        message: "Aguarde alguns segundos antes de enviar o formulário.",
      },
      "wrong-answer": {
        code: "wrong-answer" as const,
        message: "A resposta da verificação anti-spam está incorreta.",
      },
      replayed: {
        code: "invalid-challenge" as const,
        message: "Esta verificação já foi utilizada. Resolva o novo cálculo.",
      },
    };
    const response = responses[verification.reason];
    return { ok: false, code: response.code, message: response.message };
  }

  try {
    await sendContactEmail(submission, metadata);
    return {
      ok: true,
      code: "sent",
      message: "Mensagem enviada com sucesso.",
    };
  } catch (error) {
    console.error(
      "Contact form SMTP failure:",
      error instanceof Error ? `${error.name}: ${error.message}` : "unknown error",
    );
    return {
      ok: false,
      code: "smtp-error",
      message:
        "Não foi possível enviar sua mensagem agora. Tente novamente mais tarde ou use o WhatsApp.",
    };
  }
}
