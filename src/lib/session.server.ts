import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getSql } from "./db.server";

// Self-hosted staff authentication: email + password against public.staff_users,
// signed HMAC session cookie. Runs on the Node server only.

export type StaffRole = "admin" | "editor" | "front_desk";
export type StaffSession = { email: string; role: StaffRole };

export const SESSION_COOKIE = "hospital_staff_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function secret(): string {
  const value = process.env["SESSION_SECRET"];
  if (!value) throw new Error("SESSION_SECRET is not configured");
  return value;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionToken(email: string): string {
  const body = Buffer.from(
    JSON.stringify({ email, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }),
  ).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export function sessionCookieHeader(email: string): string {
  const flags = [
    `${SESSION_COOKIE}=${encodeURIComponent(createSessionToken(email))}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (process.env["COOKIE_SECURE"] === "true") flags.push("Secure");
  return flags.join("; ");
}

export function clearSessionCookieHeader(): string {
  const flags = [`${SESSION_COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (process.env["COOKIE_SECURE"] === "true") flags.push("Secure");
  return flags.join("; ");
}

export async function getStaffFromToken(token: string | null): Promise<StaffSession | null> {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = sign(body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  let payload: { email?: unknown; exp?: unknown };
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
      email?: unknown;
      exp?: unknown;
    };
  } catch {
    return null;
  }
  if (typeof payload.email !== "string" || typeof payload.exp !== "number") return null;
  if (payload.exp * 1000 < Date.now()) return null;
  // Role is read from the database so role changes take effect immediately.
  const rows = await getSql()`
    select email, role from staff_users where email = ${payload.email} limit 1
  `;
  const row = rows[0] as { email: string; role: StaffRole } | undefined;
  if (!row) return null;
  return { email: row.email, role: row.role };
}

export async function getStaffFromRequest(request: Request): Promise<StaffSession | null> {
  return getStaffFromToken(readCookie(request, SESSION_COOKIE));
}

export async function verifyCredentials(
  email: string,
  password: string,
): Promise<StaffSession | null> {
  const normalized = email.trim().toLowerCase();
  const rows = await getSql()`
    select email, role, password_hash from staff_users where email = ${normalized} limit 1
  `;
  const row = rows[0] as { email: string; role: StaffRole; password_hash: string } | undefined;
  if (!row || !verifyPassword(password, row.password_hash)) return null;
  return { email: row.email, role: row.role };
}
