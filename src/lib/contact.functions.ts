import { createServerFn } from "@tanstack/react-start";

import { contactSubmissionSchema, type ContactSubmissionInput } from "@/lib/contact-schema";

export const getContactChallenge = createServerFn().handler(async () => {
  const { createContactChallenge } = await import("@/server/contact.server");
  return createContactChallenge();
});

export const sendContactMessage = createServerFn({ method: "POST" })
  .validator((data: ContactSubmissionInput) => contactSubmissionSchema.parse(data))
  .handler(async ({ data }) => {
    const { processContactSubmission } = await import("@/server/contact.server");
    return processContactSubmission(data);
  });
