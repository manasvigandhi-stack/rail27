import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NightBridgeScene } from "@/components/NightBridgeScene";
import { PublicWallClient } from "@/components/PublicWallClient";
import { Wordmark } from "@/components/Wordmark";
import { getUnlockAtIso, isWallUnlocked } from "@/lib/env";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { DisplayNote } from "@/lib/types";
import { handleSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle: rawHandle } = await params;
  const parsed = handleSchema.safeParse(rawHandle);
  const safeHandle = parsed.success ? parsed.data : "midnight";

  return {
    title: `Leave a lock for @${safeHandle} — rail27`,
    description: `Clip a 2026 memory, 2027 wish, or sealed midnight note onto @${safeHandle}'s rail27 bridge rail.`,
    openGraph: {
      title: `Leave a lock for @${safeHandle} · rail27`,
      description:
        "Sealed until midnight on Dec 31. Clip your brass lock onto the bridge railing.",
      type: "website",
    },
  };
}

export default async function PublicWallPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle: rawHandle } = await params;
  const parsed = handleSchema.safeParse(rawHandle);
  if (!parsed.success) {
    notFound();
  }

  const handle = parsed.data;

  let owner: {
    id: string;
    handle: string;
    is_public: boolean;
    accepting_notes: boolean;
  } | null = null;
  let notes: DisplayNote[] = [];
  let loadError = false;

  const unlocked = isWallUnlocked();
  const unlockAtIso = getUnlockAtIso();

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("users")
      .select("id, handle, is_public, accepting_notes")
      .eq("handle", handle)
      .maybeSingle();

    if (error) {
      loadError = true;
    } else if (data) {
      owner = data;
      const canExposeBody = data.is_public && unlocked;
      const columns = canExposeBody
        ? "id, sender_name, hide_author, prompt_type, body, sticker, position_x, position_y, rotation, is_published, created_at"
        : "id, sender_name, hide_author, prompt_type, sticker, position_x, position_y, rotation, is_published, created_at";

      const { data: rawNotes } = await supabase
        .from("notes")
        .select(columns)
        .eq("wall_owner_id", data.id)
        .order("created_at", { ascending: true })
        .limit(500);

      notes = (rawNotes ?? []).map((n) => {
        const record = n as unknown as Record<string, unknown>;
        const isPub = Boolean(record.is_published);
        const hideAuthor = Boolean(record.hide_author);
        // Server-side sender privacy: never pass real sender_name to public visitors when hidden
        const base: DisplayNote = {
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
        if (canExposeBody && isPub && typeof record.body === "string") {
          base.body = record.body;
        }
        return base;
      });
    }
  } catch {
    loadError = true;
  }

  if (loadError) {
    return (
      <NightBridgeScene>
        <header className="mx-auto flex w-full max-w-5xl items-center px-5 py-5">
          <Wordmark href="/" size="sm" />
        </header>
        <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <h1 className="text-xl font-semibold text-white">
            Unable to load this rail right now
          </h1>
          <p className="mt-2 max-w-sm text-xs text-slate-400">
            Please check back in a moment.
          </p>
          <Link
            href="/"
            className="mt-5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs text-slate-200 hover:bg-white/10"
          >
            Back home
          </Link>
        </main>
      </NightBridgeScene>
    );
  }

  if (!owner) {
    notFound();
  }

  return (
    <PublicWallClient
      handle={owner.handle}
      isPublic={owner.is_public}
      acceptingNotes={owner.accepting_notes}
      unlocked={unlocked}
      unlockAtIso={unlockAtIso}
      initialNotes={notes}
    />
  );
}
