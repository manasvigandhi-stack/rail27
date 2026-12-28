import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionFromCookies } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { updateNoteSchema } from "@/lib/validation";

export const runtime = "nodejs";

const uuidSchema = z.string().uuid();

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid note ID." }, { status: 400 });
  }

  try {
    const raw = await request.json().catch(() => null);
    const parsed = updateNoteSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update." },
        { status: 400 }
      );
    }

    const updates: { is_published?: boolean; hide_author?: true } = {};
    if (parsed.data.is_published !== undefined) {
      updates.is_published = parsed.data.is_published;
    }
    if (parsed.data.hide_author === true) {
      updates.hide_author = true;
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("notes")
      .update(updates)
      .eq("id", id)
      .eq("wall_owner_id", session.sub)
      .select("id, is_published, hide_author")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Could not update lock visibility." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json({ error: "Lock not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, note: data });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.error(
        "[api/notes/[id]] PATCH error:",
        err instanceof Error ? err.message : "unknown"
      );
    }
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid note ID." }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("notes")
      .delete()
      .eq("id", id)
      .eq("wall_owner_id", session.sub)
      .select("id")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Could not delete lock." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json({ error: "Lock not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, deletedId: data.id });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.error(
        "[api/notes/[id]] DELETE error:",
        err instanceof Error ? err.message : "unknown"
      );
    }
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    );
  }
}
