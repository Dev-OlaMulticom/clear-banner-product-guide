import { afterEach, describe, expect, it, vi } from "vitest";

import { contactSubmissionSchema } from "@/lib/contact-schema";
import {
  buildContactEmail,
  consumeRateLimit,
  createContactChallenge,
  processContactSubmission,
  sendContactEmail,
  verifyContactChallenge,
} from "@/server/contact.server";

const secret = "contact-challenge-test-secret";
const issuedAt = 1_800_000_000_000;

afterEach(() => {
  vi.unstubAllEnvs();
});

function correctAnswer(challenge: ReturnType<typeof createContactChallenge>) {
  return String(
    challenge.operation === "+" ? challenge.a + challenge.b : challenge.a - challenge.b,
  );
}

function tamperSignature(token: string) {
  const [payload, signature] = token.split(".");
  const replacement = signature!.startsWith("A") ? "B" : "A";
  return `${payload}.${replacement}${signature!.slice(1)}`;
}

describe("contact form validation", () => {
  it("accepts a valid submission and preserves multiline content", () => {
    const result = contactSubmissionSchema.safeParse({
      email: "cliente@example.com",
      message: "Olá!\nGostaria de um orçamento.",
      challengeToken: "x".repeat(30),
      challengeAnswer: "12",
      honeypot: "",
    });

    expect(result.success).toBe(true);
    expect(result.data?.message).toBe("Olá!\nGostaria de um orçamento.");
  });

  it("rejects invalid email, control characters and unknown fields", () => {
    expect(
      contactSubmissionSchema.safeParse({
        email: "cliente@example.com\r\nBcc: spam@example.com",
        message: "Mensagem válida",
        challengeToken: "x".repeat(30),
        challengeAnswer: "12",
      }).success,
    ).toBe(false);

    expect(
      contactSubmissionSchema.safeParse({
        email: "cliente@example.com",
        message: "Mensagem com caractere inválido \u0000",
        challengeToken: "x".repeat(30),
        challengeAnswer: "12",
      }).success,
    ).toBe(false);

    expect(
      contactSubmissionSchema.safeParse({
        email: "cliente@example.com",
        message: "Mensagem válida",
        challengeToken: "x".repeat(30),
        challengeAnswer: "12",
        unexpected: "field",
      }).success,
    ).toBe(false);
  });
});

describe("anti-spam challenge", () => {
  it("validates a correctly signed challenge after a human-like fill time", () => {
    const challenge = createContactChallenge({ secret, now: issuedAt });

    expect(
      verifyContactChallenge({
        token: challenge.token,
        answer: correctAnswer(challenge),
        secret,
        now: issuedAt + 3_000,
      }),
    ).toEqual({ ok: true });
  });

  it("rejects a tampered signature", () => {
    const challenge = createContactChallenge({ secret, now: issuedAt });

    expect(
      verifyContactChallenge({
        token: tamperSignature(challenge.token),
        answer: correctAnswer(challenge),
        secret,
        now: issuedAt + 3_000,
      }),
    ).toEqual({ ok: false, reason: "invalid" });
  });

  it("rejects wrong answers and prevents brute-force retries with the same token", () => {
    const challenge = createContactChallenge({ secret, now: issuedAt });
    const wrongAnswer = String(Number(correctAnswer(challenge)) + 1);

    expect(
      verifyContactChallenge({
        token: challenge.token,
        answer: wrongAnswer,
        secret,
        now: issuedAt + 3_000,
      }),
    ).toEqual({ ok: false, reason: "wrong-answer" });

    expect(
      verifyContactChallenge({
        token: challenge.token,
        answer: correctAnswer(challenge),
        secret,
        now: issuedAt + 4_000,
      }),
    ).toEqual({ ok: false, reason: "replayed" });
  });

  it("rejects submissions that are too fast or expired", () => {
    const fastChallenge = createContactChallenge({ secret, now: issuedAt });
    expect(
      verifyContactChallenge({
        token: fastChallenge.token,
        answer: correctAnswer(fastChallenge),
        secret,
        now: issuedAt + 500,
      }),
    ).toEqual({ ok: false, reason: "too-fast" });

    const expiredChallenge = createContactChallenge({ secret, now: issuedAt });
    expect(
      verifyContactChallenge({
        token: expiredChallenge.token,
        answer: correctAnswer(expiredChallenge),
        secret,
        now: issuedAt + 15 * 60 * 1000 + 1,
      }),
    ).toEqual({ ok: false, reason: "expired" });
  });

  it("does not accept a challenge signed with another secret", () => {
    const challenge = createContactChallenge({ secret, now: issuedAt });

    expect(
      verifyContactChallenge({
        token: challenge.token,
        answer: correctAnswer(challenge),
        secret: "another-secret",
        now: issuedAt + 3_000,
      }),
    ).toEqual({ ok: false, reason: "invalid" });
  });
});

describe("contact email construction and rate limiting", () => {
  it("builds a plain-text email with reply-to and without HTML injection", () => {
    const submission = contactSubmissionSchema.parse({
      email: "cliente@example.com",
      message: "Linha 1\nLinha 2 <strong>não deve virar HTML</strong>",
      challengeToken: "x".repeat(30),
      challengeAnswer: "12",
      honeypot: "",
    });

    const email = buildContactEmail(submission, {
      recipient: "contato@effercomercio.com.br",
      from: "site@effercomercio.com.br",
      ip: "203.0.113.10",
      userAgent: "test-agent",
    });

    expect(email.to).toBe("contato@effercomercio.com.br");
    expect(email.replyTo).toBe("cliente@example.com");
    expect(email.subject).toBe("Novo contato pelo site");
    expect(email.text).toContain("Linha 1\nLinha 2 <strong>não deve virar HTML</strong>");
    expect(email.text).toContain("203.0.113.10");
    expect(email).not.toHaveProperty("html");
  });

  it("limits repeated submissions inside a sliding window", () => {
    const key = `test-${crypto.randomUUID()}`;
    expect(consumeRateLimit(key, { limit: 2, windowMs: 1_000, now: 10_000 })).toBe(true);
    expect(consumeRateLimit(key, { limit: 2, windowMs: 1_000, now: 10_100 })).toBe(true);
    expect(consumeRateLimit(key, { limit: 2, windowMs: 1_000, now: 10_200 })).toBe(false);
    expect(consumeRateLimit(key, { limit: 2, windowMs: 1_000, now: 11_100 })).toBe(true);
  });

  it("passes the constructed message to the SMTP transport", async () => {
    vi.stubEnv("SMTP_PASS", "test-only-password");
    const sentMessages: unknown[] = [];
    const submission = contactSubmissionSchema.parse({
      email: "cliente@example.com",
      message: "Mensagem de teste",
      challengeToken: "x".repeat(30),
      challengeAnswer: "12",
      honeypot: "",
    });

    await sendContactEmail(
      submission,
      { ip: "198.51.100.20", userAgent: "vitest" },
      {
        sendMail: async (message) => {
          sentMessages.push(message);
        },
      },
    );

    expect(sentMessages).toHaveLength(1);
    expect(sentMessages[0]).toMatchObject({
      to: "contato@effercomercio.com.br",
      replyTo: "cliente@example.com",
      subject: "Novo contato pelo site",
    });
  });

  it("accepts honeypot submissions without attempting SMTP delivery", async () => {
    const submission = contactSubmissionSchema.parse({
      email: "bot@example.com",
      message: "spam submission",
      challengeToken: "x".repeat(30),
      challengeAnswer: "0",
      honeypot: "filled-by-bot",
    });

    await expect(processContactSubmission(submission)).resolves.toEqual({
      ok: true,
      code: "sent",
      message: "Mensagem enviada.",
    });
  });
});
