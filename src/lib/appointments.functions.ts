import { createServerFn } from "@tanstack/react-start";
import { appointmentSubmissionSchema } from "./appointment-schema";

export const submitAppointmentRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => appointmentSubmissionSchema.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    // Spam checks: a hidden field people leave empty, and a form filled faster than a person can.
    if (data.company !== "" || data.elapsedMs < 1500) return { ok: true };

    const { getSql } = await import("./db.server");
    try {
      await getSql()`
        insert into appointment_requests
          (id, patient_name, phone, email, department_name, doctor_name, preferred_date, preferred_time, consent)
        values
          (${crypto.randomUUID()}, ${data.patientName}, ${data.phone},
           ${data.email === "" ? null : data.email}, ${data.speciality}, ${data.doctor},
           ${data.preferredDate}, ${data.preferredTime}, true)
      `;
    } catch (error) {
      // Never log patient details.
      console.error(
        `[appointments] insert failed: ${(error as { code?: string }).code ?? "unknown"}`,
      );
      return { ok: false };
    }
    return { ok: true };
  });
