import { NextResponse } from "next/server";
import { getUnlockAtIso, isWallUnlocked } from "@/lib/env";
import { getSupabaseAdmin } from "@/lib/supabase";
import { handleSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ handle: string }> }
) {
  const { handle: rawHandle } = await context.params;
  const parsedHandle = handleSchema.safeParse(rawHandle);
  if (!parsedHandle.success) {
    return NextResponse.json({ error: "Rail not found." }, { status: 404 });
  }

  const handle = parsedHandle.data;

  try {
    const supabase = getSupabaseAdmin();
    const { data: owner, error: ownerError } = await supabase
      .from("users")
      .select("id, handle, is_public, accepting_notes")
      .eq("handle", handle)
      .maybeSingle();

    if (ownerError) {
      return NextResponse.json(
        { error: "Unable to load rail right now." },
        { status: 500 }
      );
    }

    if (!owner) {
      return NextResponse.json({ error: "Rail not found." }, { status: 404 });
    }

    const now = new Date();
    const unlocked = isWallUnlocked(now);
    const canExposePublishedBody = owner.is_public && unlocked;

    const columns = canExposePublishedBody
      ? "id, sender_name, hide_author, prompt_type, body, sticker, position_x, position_y, rotation, is_published, created_at"
      : "id, sender_name, hide_author, prompt_type, sticker, position_x, position_y, rotation, is_published, created_at";

    const { data: rawNotes, error: notesError } = await supabase
      .from("notes")
      .select(columns)
      .eq("wall_owner_id", owner.id)
      .order("created_at", { ascending: true })
      .limit(500);

    if (notesError) {
      return NextResponse.json(
        { error: "Unable to load locks right now." },
        { status: 500 }
      );
    }

    const notes = (rawNotes ?? []).map((n) => {
      const record = n as unknown as Record<string, unknown>;
      const isPub = Boolean(record.is_published);
      const hideAuthor = Boolean(record.hide_author);
      // Server-side sender privacy: strip real sender_name on public API when hide_author is true
      const base = {
        id: String(record.id),
        sender_name: hideAuthor ? "Anonymous" : String(record.sender_name),
        hide_author: hideAuthor,
        prompt_type: record.prompt_type as "memory" | "wish" | "note",
        sticker: (record.sticker as string | null) ?? null,
        position_x: Number(record.position_x),
        position_y: Number(record.position_y),
        rotation: Number(record.rotation),
        is_published: isPub,
        created_at: String(record.created_at),
      };
      if (canExposePublishedBody && isPub && typeof record.body === "string") {
        return { ...base, body: record.body };
      }
      return base;
    });

    return NextResponse.json(
      {
        wall: {
          handle: owner.handle,
          is_public: owner.is_public,
          accepting_notes: owner.accepting_notes,
          unlocked,
          unlock_at: getUnlockAtIso(),
          server_time: now.toISOString(),
        },
        notes,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.error(
        "[api/walls] error:",
        err instanceof Error ? err.message : "unknown"
      );
    }
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    );
  }
}
