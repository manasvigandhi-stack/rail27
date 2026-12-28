import { NextResponse } from "next/server";
import { getClientIp, hashIp } from "@/lib/auth";
import { generateLockPosition } from "@/lib/rail";
import { getSupabaseAdmin } from "@/lib/supabase";
import { createNoteSchema } from "@/lib/validation";

export const runtime = "nodejs";

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const raw = await request.json().catch(() => null);
    const parsed = createNoteSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid lock submission." },
        { status: 400 }
      );
    }

    const {
      handle,
      sender_name,
      prompt_type,
      body,
      sticker,
      hide_author,
      website,
    } = parsed.data;
    const hideAuthor = Boolean(hide_author);

    // Honeypot check: silently succeed for bots without storing anything
    if (website && website.trim().length > 0) {
      return NextResponse.json(
        {
          ok: true,
          note: {
            id: "sealed",
            sender_name: hideAuthor ? "Anonymous" : sender_name,
            hide_author: hideAuthor,
            prompt_type,
            sticker: sticker ?? null,
            position_x: 50,
            position_y: 50,
            rotation: 0,
            is_published: false,
            created_at: new Date().toISOString(),
          },
        },
        { status: 201 }
      );
    }

    const supabase = getSupabaseAdmin();

    // Rate limit: max 5 submissions per hashed IP per 10 minutes
    const ipHash = hashIp(getClientIp(request));
    const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();

    const { count: recentCount, error: rlError } = await supabase
      .from("rate_limits")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", windowStart);

    if (rlError) {
      return NextResponse.json(
        { error: "Unable to verify request limit. Please try again." },
        { status: 500 }
      );
    }

    if ((recentCount ?? 0) >= RATE_LIMIT_MAX) {
      return NextResponse.json(
        {
          error:
            "Too many locks clipped recently. Please wait a few minutes and try again.",
        },
        { status: 429 }
      );
    }

    // Look up wall owner
    const { data: owner, error: ownerError } = await supabase
      .from("users")
      .select("id, handle, accepting_notes")
      .eq("handle", handle)
      .maybeSingle();

    if (ownerError) {
      return NextResponse.json(
        { error: "Unable to reach this rail right now." },
        { status: 500 }
      );
    }

    if (!owner) {
      return NextResponse.json(
        { error: "This midnight rail does not exist." },
        { status: 404 }
      );
    }

    if (!owner.accepting_notes) {
      return NextResponse.json(
        { error: "This rail is currently closed to new locks." },
        { status: 403 }
      );
    }

    // Fetch existing positions to avoid direct overlap
    const { data: existingPositions } = await supabase
      .from("notes")
      .select("position_x, position_y")
      .eq("wall_owner_id", owner.id)
      .order("created_at", { ascending: false })
      .limit(200);

    const pos = generateLockPosition(existingPositions ?? []);

    const { data: inserted, error: insertError } = await supabase
      .from("notes")
      .insert({
        wall_owner_id: owner.id,
        sender_name,
        hide_author: hideAuthor,
        prompt_type,
        body,
        sticker: sticker ?? null,
        position_x: pos.position_x,
        position_y: pos.position_y,
        rotation: pos.rotation,
        is_published: false,
      })
      .select(
        "id, sender_name, hide_author, prompt_type, sticker, position_x, position_y, rotation, is_published, created_at"
      )
      .single();

    if (insertError || !inserted) {
      return NextResponse.json(
        { error: "Could not clip your lock. Please try again." },
        { status: 500 }
      );
    }

    // Record rate limit hit (best effort)
    await supabase.from("rate_limits").insert({
      ip_hash: ipHash,
      wall_handle: owner.handle,
    });

    // Never echo back the real sender_name on public POST responses when hidden
    const publicNote = inserted.hide_author
      ? { ...inserted, sender_name: "Anonymous", hide_author: true }
      : { ...inserted, hide_author: false };

    return NextResponse.json({ ok: true, note: publicNote }, { status: 201 });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.error(
        "[api/notes] error:",
        err instanceof Error ? err.message : "unknown"
      );
    }
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    );
  }
}
