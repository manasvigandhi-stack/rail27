import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { updateSettingsSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const raw = await request.json().catch(() => null);
    const parsed = updateSettingsSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings." },
        { status: 400 }
      );
    }

    const updates: { is_public?: boolean; accepting_notes?: boolean } = {};
    if (parsed.data.is_public !== undefined) {
      updates.is_public = parsed.data.is_public;
    }
    if (parsed.data.accepting_notes !== undefined) {
      updates.accepting_notes = parsed.data.accepting_notes;
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("users")
      .update(updates)
      .eq("id", session.sub)
      .select("handle, is_public, accepting_notes")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Could not update settings." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, user: data });
  } catch {
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    );
  }
}
