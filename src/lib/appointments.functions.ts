import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";
import { appointmentSubmissionSchema } from "./appointment-schema";

export const submitAppointmentRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => appointmentSubmissionSchema.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    // Spam checks: a hidden field people leave empty, and a form filled faster than a person can.
    if (data.company !== "" || data.elapsedMs < 1500) return { ok: true };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = crypto.randomUUID();
    const { error } = await supabaseAdmin.from("appointment_requests").insert({
      id,
      patient_name: data.patientName,
      phone: data.phone,
      email: data.email === "" ? null : data.email,
      department_name: data.speciality,
      doctor_name: data.doctor,
      preferred_date: data.preferredDate,
      preferred_time: data.preferredTime,
      consent: true,
    });
    if (error) {
      // Never log patient details.
      console.error(`[appointments] insert failed: ${error.code}`);
      return { ok: false };
    }

    // The alert carries no patient details; staff read them in the dashboard.
    const result = await notifyOwner(
      {
        subject: "New appointment request on the hospital website",
        text: "A new appointment request has been received through the website.\n\nSign in to the staff dashboard and open Appointment requests to view it and contact the patient.",
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `appointment-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
    return { ok: true };
  });
