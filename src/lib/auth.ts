import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminSecret } from "./env";

export const USER_COOKIE_NAME = "plot26_session";
export const ADMIN_COOKIE_NAME = "plot26_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days
const ADMIN_TTL_SECONDS = 60 * 60 * 6; // 6 hours
const BCRYPT_ROUNDS = 12;

export interface SessionPayload {
  sub: string;
  handle: string;
  exp: number;
}

function deriveKey(purpose: string): Buffer {
  return crypto
    .createHmac("sha256", getAdminSecret())
    .update(`plot26:${purpose}`)
    .digest();
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): string {
  const padded = input + "=".repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(
    padded.replace(/-/g, "+").replace(/_/g, "/"),
    "base64"
  ).toString("utf8");
}

function signToken(payload: object, purpose: string): string {
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto
    .createHmac("sha256", deriveKey(purpose))
    .update(encoded)
    .digest();
  return `${encoded}.${base64UrlEncode(sig)}`;
}

function verifyToken<T extends { exp?: number }>(
  token: string | undefined,
  purpose: string
): T | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  let expectedSig: Buffer;
  try {
    expectedSig = crypto
      .createHmac("sha256", deriveKey(purpose))
      .update(encoded)
      .digest();
  } catch {
    return null;
  }

  const providedSig = Buffer.from(
    sig.replace(/-/g, "+").replace(/_/g, "/") +
      "=".repeat((4 - (sig.length % 4)) % 4),
    "base64"
  );

  if (expectedSig.length !== providedSig.length) return null;
  if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(encoded)) as T;
    if (!parsed || typeof parsed.exp !== "number") return null;
    if (Math.floor(Date.now() / 1000) >= parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function createSessionToken(userId: string, handle: string): string {
  const payload: SessionPayload = {
    sub: userId,
    handle,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  return signToken(payload, "user-session");
}

export function verifySessionToken(
  token: string | undefined
): SessionPayload | null {
  return verifyToken<SessionPayload>(token, "user-session");
}

export function createAdminToken(): string {
  return signToken(
    { role: "admin", exp: Math.floor(Date.now() / 1000) + ADMIN_TTL_SECONDS },
    "admin-session"
  );
}

export function verifyAdminToken(token: string | undefined): boolean {
  const payload = verifyToken<{ role?: string; exp?: number }>(
    token,
    "admin-session"
  );
  return payload?.role === "admin";
}

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(USER_COOKIE_NAME)?.value);
}

export async function isAdminFromCookies(): Promise<boolean> {
  const cookieStore = await cookies();
  return verifyAdminToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
}

export function setSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(USER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(USER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function setAdminCookie(res: NextResponse, token: string): void {
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_TTL_SECONDS,
  });
}

export function clearAdminCookie(res: NextResponse): void {
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function constantTimeCompareSecret(candidate: string): boolean {
  let expected: string;
  try {
    expected = getAdminSecret();
  } catch {
    return false;
  }
  const a = crypto.createHash("sha256").update(candidate).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function hashIp(rawIp: string): string {
  return crypto
    .createHmac("sha256", deriveKey("ip-rate-limit"))
    .update(rawIp.trim() || "unknown")
    .digest("hex");
}

export function getClientIp(request: Request): string {
  const vercelForwarded = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    return vercelForwarded.split(",")[0]?.trim() || "unknown";
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp?.trim()) {
    return realIp.trim();
  }
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return "unknown";
}
