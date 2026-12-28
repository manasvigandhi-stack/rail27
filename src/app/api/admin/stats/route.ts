import { NextResponse } from "next/server";
import { isAdminFromCookies } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const isAdmin = await isAdminFromCookies();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = getSupabaseAdmin();

    // Aggregate COUNT(*) queries only. Never select note `body`.
    const [
      totalUsersRes,
      publicWallsRes,
      privateWallsRes,
      activeWallsRes,
      totalNotesRes,
      memoryRes,
      wishRes,
      noteRes,
    ] = await Promise.all([
      supabase.from("users").select("id", { count: "exact", head: true }),
      supabase
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("is_public", true),
      supabase
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("is_public", false),
      supabase
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("accepting_notes", true),
      supabase.from("notes").select("id", { count: "exact", head: true }),
      supabase
        .from("notes")
        .select("id", { count: "exact", head: true })
        .eq("prompt_type", "memory"),
      supabase
        .from("notes")
        .select("id", { count: "exact", head: true })
        .eq("prompt_type", "wish"),
      supabase
        .from("notes")
        .select("id", { count: "exact", head: true })
        .eq("prompt_type", "note"),
    ]);

    return NextResponse.json(
      {
        stats: {
          totalUsers: totalUsersRes.count ?? 0,
          publicWalls: publicWallsRes.count ?? 0,
          privateWalls: privateWallsRes.count ?? 0,
          activeWalls: activeWallsRes.count ?? 0,
          totalNotes: totalNotesRes.count ?? 0,
          byPromptType: {
            memory: memoryRes.count ?? 0,
            wish: wishRes.count ?? 0,
            note: noteRes.count ?? 0,
          },
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to load aggregate stats." },
      { status: 500 }
    );
  }
}
