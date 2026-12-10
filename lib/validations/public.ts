import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1, { error: "Please enter your name." }).max(100, { error: "Name is too long." }),
  email: z.email({ error: "Please enter a valid email address." }).trim().max(254),
  subject: z
    .string()
    .trim()
    .min(1, { error: "Please add a subject." })
    .max(150, { error: "Subject must be 150 characters or fewer." }),
  message: z
    .string()
    .trim()
    .min(10, { error: "Message must be at least 10 characters." })
    .max(5000, { error: "Message must be 5,000 characters or fewer." }),
});

export const newsletterSchema = z.object({
  email: z.email({ error: "Please enter a valid email address." }).trim().max(254),
});
