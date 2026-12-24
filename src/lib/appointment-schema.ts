import { z } from "zod";

export const TIME_SLOTS = [
  "Morning (9 am – 12 pm)",
  "Afternoon (12 pm – 4 pm)",
  "Evening (4 pm – 7 pm)",
] as const;

export const MAX_DAYS_AHEAD = 180;

/** A preferred date may not be in the past, or more than MAX_DAYS_AHEAD days away. */
export function isDateAllowed(date: string, now: Date = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const chosen = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(chosen)) return false;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const day = 86_400_000;
  // One day of tolerance covers visitors whose local date differs from the server's.
  return chosen >= today - day && chosen <= today + MAX_DAYS_AHEAD * day;
}

export const appointmentSchema = z.object({
  patientName: z
    .string()
    .trim()
    .min(2, "Please enter the patient's full name.")
    .max(100, "Name is too long."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9\s-]{5,18}$/, "Enter a valid phone number.")
    .refine((v) => {
      const digits = v.replace(/\D/g, "").length;
      return digits >= 7 && digits <= 15;
    }, "Enter a valid phone number."),
  email: z.union([
    z.literal(""),
    z.string().trim().max(200).email("Enter a valid email address, or leave it blank."),
  ]),
  speciality: z.string().trim().min(1, "Choose a speciality.").max(120),
  doctor: z.string().trim().max(160),
  preferredDate: z
    .string()
    .refine((v) => isDateAllowed(v), "Choose a date from today, up to six months ahead."),
  preferredTime: z.enum(TIME_SLOTS, { message: "Choose a preferred time." }),
  consent: z.literal(true, {
    message: "Please confirm that we may contact you about this request.",
  }),
});

export type AppointmentInput = z.infer<typeof appointmentSchema>;

/** What the form sends: the visible fields plus two spam checks. */
export const appointmentSubmissionSchema = appointmentSchema.extend({
  company: z.string().max(200),
  elapsedMs: z.number().finite(),
});
