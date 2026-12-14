import { z } from "zod";

const noUnsafeControlCharacters = (value: string) => {
  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code <= 8 || code === 11 || code === 12 || (code >= 14 && code <= 31) || code === 127) {
      return false;
    }
  }
  return true;
};

export const contactSubmissionSchema = z
  .object({
    email: z.string().trim().max(254).pipe(z.email()),
    message: z
      .string()
      .trim()
      .min(5)
      .max(4000)
      .refine(noUnsafeControlCharacters, "A mensagem contém caracteres inválidos."),
    challengeToken: z.string().min(20).max(1000),
    challengeAnswer: z
      .string()
      .trim()
      .regex(/^\d{1,3}$/, "Informe apenas números."),
    honeypot: z.string().max(200).optional().default(""),
  })
  .strict();

export type ContactSubmissionInput = z.input<typeof contactSubmissionSchema>;
export type ContactSubmission = z.output<typeof contactSubmissionSchema>;

export type ContactChallenge = {
  a: number;
  b: number;
  operation: "+" | "-";
  token: string;
  expiresAt: string;
};

export type ContactSubmitResult = {
  ok: boolean;
  code:
    | "sent"
    | "invalid-challenge"
    | "expired"
    | "too-fast"
    | "wrong-answer"
    | "rate-limited"
    | "smtp-error";
  message: string;
};
