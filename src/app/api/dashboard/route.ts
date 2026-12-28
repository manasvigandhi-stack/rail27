import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { getUnlockAtIso, isWallUnlocked } from "@/lib/env";
import { getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: user, error: userError } = await supabase
      .from("users")
      .select("id, handle, is_public, accepting_notes, created_at")
      .eq("id", session.sub)
      .maybeSingle();

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const unlocked = isWallUnlocked(now);
    const unlockAtIso = getUnlockAtIso();

    // SERVER-SIDE MIDNIGHT LOCK:
    // Never select or return `body` before UNLOCK_AT has passed in server UTC time.
    // Owner always sees real `sender_name` plus `hide_author` privacy status.
    const columns = unlocked
      ? "id, sender_name, hide_author, prompt_type, body, sticker, position_x, position_y, rotation, is_published, created_at"
      : "id, sender_name, hide_author, prompt_type, sticker, position_x, position_y, rotation, is_published, created_at";

    const { data: notes, error: notesError } = await supabase
      .from("notes")
      .select(columns)
      .eq("wall_owner_id", user.id)
      .order("created_at", { ascending: true });

    if (notesError) {
      return NextResponse.json(
        { error: "Unable to load your locks right now." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        user: {
          handle: user.handle,
          is_public: user.is_public,
          accepting_notes: user.accepting_notes,
          created_at: user.created_at,
        },
        unlocked,
        unlock_at: unlockAtIso,
        server_time: now.toISOString(),
        notes: notes ?? [],
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    );
  }
}
