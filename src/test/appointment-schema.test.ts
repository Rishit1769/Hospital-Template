import { describe, expect, it } from "vitest";
import { appointmentSchema, isDateAllowed } from "@/lib/appointment-schema";

const today = new Date().toISOString().slice(0, 10);
const valid = {
  patientName: "Asha Verma",
  phone: "+91 98765 43210",
  email: "",
  speciality: "Cardiology",
  doctor: "",
  preferredDate: today,
  preferredTime: "Morning (9 am – 12 pm)",
  consent: true,
};

describe("appointment request rules", () => {
  it("accepts a complete request with no email", () => {
    expect(appointmentSchema.safeParse(valid).success).toBe(true);
  });

  it("requires privacy consent", () => {
    expect(appointmentSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });

  it("rejects a phone number that is not a phone number", () => {
    expect(appointmentSchema.safeParse({ ...valid, phone: "call me" }).success).toBe(false);
    expect(appointmentSchema.safeParse({ ...valid, phone: "123" }).success).toBe(false);
  });

  it("requires a speciality", () => {
    expect(appointmentSchema.safeParse({ ...valid, speciality: "" }).success).toBe(false);
  });

  it("rejects dates in the past and more than six months ahead", () => {
    const now = new Date("2026-12-24T10:00:00Z");
    expect(isDateAllowed("2026-12-24", now)).toBe(true);
    expect(isDateAllowed("2026-12-20", now)).toBe(false);
    expect(isDateAllowed("2027-12-24", now)).toBe(false);
    expect(isDateAllowed("not-a-date", now)).toBe(false);
  });
});
