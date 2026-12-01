import { z } from "zod";

export const CALLING_WINDOWS = [
  "09:00-18:00 IST",
  "09:00-12:00 IST",
  "12:00-15:00 IST",
  "15:00-18:00 IST",
  "18:00-21:00 IST",
] as const;

export const createEnquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name must be 100 characters or fewer.")
    .regex(
      /^[a-zA-Z\s.'-]+$/,
      "Full name can only contain letters, spaces, dots, hyphens, and apostrophes."
    ),
  phone: z
    .string()
    .trim()
    .transform((val) => {
      const digits = val.replace(/\D/g, "");
      if (digits.length === 12 && digits.startsWith("91")) {
        return `+${digits}`;
      }
      if (digits.length === 10) {
        return `+91${digits}`;
      }
      return val;
    })
    .refine((val) => /^\+91\d{10}$/.test(val), {
      message: "Phone number must be a valid 10-digit Indian number (+91).",
    }),
  project_name: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters.")
    .max(120, "Project name must be 120 characters or fewer."),
  city: z
    .string()
    .trim()
    .min(2, "City must be at least 2 characters.")
    .max(80, "City must be 80 characters or fewer.")
    .regex(
      /^[a-zA-Z\s.-]+$/,
      "City can only contain letters, spaces, dots, and hyphens."
    ),
  budget: z.coerce
    .number()
    .int("Budget must be a whole number.")
    .positive("Budget must be a positive whole number."),
  calling_window: z.enum(CALLING_WINDOWS, {
    message: "Please select a valid calling window.",
  }),
});

export type CreateEnquiryInput = z.infer<typeof createEnquirySchema>;
