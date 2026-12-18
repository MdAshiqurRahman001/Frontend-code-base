import { z } from "zod";

// Support ticket form (module/Dashboard/Support/SupportTicketForm.tsx)
export const ticketSchema = z.object({
  subject: z.string().min(3, "Subject is required"),
  category: z.string().default("general"),
  message: z.string().min(10, "Please describe your issue in more detail"),
});

export type TicketFormValues = z.infer<typeof ticketSchema>;
