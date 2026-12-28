export function getSupabaseConfig(): { url: string; serviceKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";

  if (!url) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL environment variable.");
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(
      "Invalid NEXT_PUBLIC_SUPABASE_URL format. Expected a full https:// URL."
    );
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(
      "Invalid NEXT_PUBLIC_SUPABASE_URL protocol. Expected http:// or https://."
    );
  }

  if (!serviceKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY environment variable.");
  }

  return { url: url.replace(/\/+$/, ""), serviceKey };
}

export function getAdminSecret(): string {
  const secret = process.env.ADMIN_SECRET?.trim();
  if (!secret) {
    throw new Error("Missing ADMIN_SECRET environment variable.");
  }
  if (process.env.NODE_ENV === "production" && secret.length < 32) {
    throw new Error(
      "ADMIN_SECRET must be at least 32 characters in production."
    );
  }
  return secret;
}

const DEFAULT_UNLOCK_AT_ISO = "2026-12-31T18:30:00.000Z";

/**
 * Returns the configured UNLOCK_AT ISO string.
 * If missing or invalid, falls back to 2026-12-31T18:30:00.000Z (Jan 1, 2027 00:00 IST).
 */
export function getUnlockAtIso(): string {
  const raw = process.env.UNLOCK_AT?.trim();
  if (!raw) {
    return DEFAULT_UNLOCK_AT_ISO;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[env] Invalid UNLOCK_AT value "${raw}" — defaulting to locked.`);
    }
    return DEFAULT_UNLOCK_AT_ISO;
  }
  return parsed.toISOString();
}

export function getUnlockAtDate(): Date {
  return new Date(getUnlockAtIso());
}

/**
 * Strict server-side midnight lock check.
 * Missing UNLOCK_AT falls back to DEFAULT_UNLOCK_AT_ISO (2026-12-31T18:30:00.000Z),
 * while invalid UNLOCK_AT strictly returns false (locked).
 */
export function isWallUnlocked(now: Date = new Date()): boolean {
  const raw = process.env.UNLOCK_AT?.trim();
  if (!raw) {
    return now.getTime() >= new Date(DEFAULT_UNLOCK_AT_ISO).getTime();
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return false;
  }
  return now.getTime() >= parsed.getTime();
}
