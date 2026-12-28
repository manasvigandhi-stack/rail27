import { NextResponse } from "next/server";
import {
  createSessionToken,
  getClientIp,
  hashIp,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { authSchema } from "@/lib/validation";

export const runtime = "nodejs";

const LOGIN_RATE_LIMIT_HANDLE = "__auth_login__";
const LOGIN_RATE_LIMIT_MAX = 10;
const LOGIN_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

function logDevError(context: string, err: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.error(`[auth/login] ${context}:`, err);
  }
}

export async function POST(request: Request) {
  try {
    const raw = await request.json().catch(() => null);
    const parsed = authSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    const { handle, password } = parsed.data;
    const supabase = getSupabaseAdmin();

    const ipHash = hashIp(getClientIp(request));
    const windowStart = new Date(
      Date.now() - LOGIN_RATE_LIMIT_WINDOW_MS
    ).toISOString();

    const { count: failedCount, error: rlError } = await supabase
      .from("rate_limits")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .eq("wall_handle", LOGIN_RATE_LIMIT_HANDLE)
      .gte("created_at", windowStart);

    if (rlError) {
      logDevError("Rate limit check error", {
        code: rlError.code,
        message: rlError.message,
      });
      return NextResponse.json(
        { error: "Unable to sign in right now. Please try again." },
        { status: 500 }
      );
    }

    if ((failedCount ?? 0) >= LOGIN_RATE_LIMIT_MAX) {
      return NextResponse.json(
        {
          error: "Too many failed sign-in attempts. Please wait a few minutes.",
        },
        { status: 429 }
      );
    }

    const { data: user, error } = await supabase
      .from("users")
      .select("id, handle, password_hash")
      .eq("handle", handle)
      .maybeSingle();

    if (error) {
      logDevError("Supabase user lookup error", {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      return NextResponse.json(
        {
          error:
            process.env.NODE_ENV !== "production"
              ? `Sign-in lookup failed (${error.code || "DB_ERROR"}): ${error.message}`
              : "Unable to sign in right now. Please try again.",
        },
        { status: 500 }
      );
    }

    if (!user) {
      await supabase.from("rate_limits").insert({
        ip_hash: ipHash,
        wall_handle: LOGIN_RATE_LIMIT_HANDLE,
      });
      return NextResponse.json(
        { error: "Invalid handle or password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      await supabase.from("rate_limits").insert({
        ip_hash: ipHash,
        wall_handle: LOGIN_RATE_LIMIT_HANDLE,
      });
      return NextResponse.json(
        { error: "Invalid handle or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken(user.id, user.handle);
    const res = NextResponse.json({ ok: true, handle: user.handle });
    setSessionCookie(res, token);
    return res;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unexpected server error.";
    logDevError("Configuration or runtime error", message);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV !== "production"
            ? message
            : "Server configuration error. Please try again later.",
      },
      { status: 500 }
    );
  }
}
