import { NextResponse } from "next/server";
import {
  createSessionToken,
  getClientIp,
  hashIp,
  hashPassword,
  setSessionCookie,
} from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { authSchema } from "@/lib/validation";

export const runtime = "nodejs";

const SIGNUP_RATE_LIMIT_HANDLE = "__auth_signup__";
const SIGNUP_RATE_LIMIT_MAX = 5;
const SIGNUP_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

function logDevError(context: string, err: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.error(`[auth/signup] ${context}:`, err);
  }
}

export async function POST(request: Request) {
  try {
    const raw = await request.json().catch(() => null);
    const parsed = authSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const { handle, password } = parsed.data;
    const supabase = getSupabaseAdmin();

    const ipHash = hashIp(getClientIp(request));
    const windowStart = new Date(
      Date.now() - SIGNUP_RATE_LIMIT_WINDOW_MS
    ).toISOString();

    const { count: signupCount, error: rlError } = await supabase
      .from("rate_limits")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .eq("wall_handle", SIGNUP_RATE_LIMIT_HANDLE)
      .gte("created_at", windowStart);

    if (rlError) {
      logDevError("Rate limit check error", {
        code: rlError.code,
        message: rlError.message,
      });
      return NextResponse.json(
        { error: "Unable to verify handle right now. Please try again." },
        { status: 500 }
      );
    }

    if ((signupCount ?? 0) >= SIGNUP_RATE_LIMIT_MAX) {
      return NextResponse.json(
        {
          error: "Too many rails created recently. Please wait a few minutes.",
        },
        { status: 429 }
      );
    }

    const { data: existing, error: lookupError } = await supabase
      .from("users")
      .select("id")
      .eq("handle", handle)
      .maybeSingle();

    if (lookupError) {
      logDevError("Supabase handle lookup error", {
        code: lookupError.code,
        message: lookupError.message,
        details: lookupError.details,
        hint: lookupError.hint,
      });
      return NextResponse.json(
        {
          error:
            process.env.NODE_ENV !== "production"
              ? `Handle lookup failed (${lookupError.code || "DB_ERROR"}): ${lookupError.message}`
              : "Unable to verify handle right now. Please try again.",
        },
        { status: 500 }
      );
    }

    if (existing) {
      return NextResponse.json(
        { error: "That handle is already taken. Try another one." },
        { status: 409 }
      );
    }

    const password_hash = await hashPassword(password);

    const { data: created, error: insertError } = await supabase
      .from("users")
      .insert({
        handle,
        password_hash,
        is_public: false,
        accepting_notes: true,
      })
      .select("id, handle")
      .single();

    if (insertError || !created) {
      if (insertError?.code === "23505") {
        return NextResponse.json(
          { error: "That handle is already taken. Try another one." },
          { status: 409 }
        );
      }
      logDevError("Supabase user insert error", {
        code: insertError?.code,
        message: insertError?.message,
        details: insertError?.details,
        hint: insertError?.hint,
      });
      return NextResponse.json(
        {
          error:
            process.env.NODE_ENV !== "production" && insertError
              ? `Could not create rail (${insertError.code || "DB_ERROR"}): ${insertError.message}`
              : "Could not create your rail. Please try again.",
        },
        { status: 500 }
      );
    }

    // Record rate limit hit after successful signup
    await supabase.from("rate_limits").insert({
      ip_hash: ipHash,
      wall_handle: SIGNUP_RATE_LIMIT_HANDLE,
    });

    const token = createSessionToken(created.id, created.handle);
    const res = NextResponse.json(
      { ok: true, handle: created.handle },
      { status: 201 }
    );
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
