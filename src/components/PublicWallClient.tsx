"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Plus, Sparkles } from "lucide-react";
import { BridgeRail } from "@/components/BridgeRail";
import { ClipLockModal } from "@/components/ClipLockModal";
import { CountdownTimer } from "@/components/CountdownTimer";
import { NightBridgeScene } from "@/components/NightBridgeScene";
import { NoteDetailModal } from "@/components/NoteDetailModal";
import { Wordmark } from "@/components/Wordmark";
import type { DisplayNote } from "@/lib/types";

interface PublicWallClientProps {
  handle: string;
  isPublic: boolean;
  acceptingNotes: boolean;
  unlocked: boolean;
  unlockAtIso: string;
  initialNotes: DisplayNote[];
}

export function PublicWallClient({
  handle,
  isPublic,
  acceptingNotes,
  unlocked,
  unlockAtIso,
  initialNotes,
}: PublicWallClientProps) {
  const router = useRouter();
  const [notes, setNotes] = useState<DisplayNote[]>(initialNotes);
  const [clipOpen, setClipOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<DisplayNote | null>(null);
  const [newestNoteId, setNewestNoteId] = useState<string | null>(null);
  const newestTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (newestTimerRef.current !== null) {
        window.clearTimeout(newestTimerRef.current);
      }
    };
  }, []);

  const handleSubmitted = (note: DisplayNote) => {
    setNotes((prev) => [...prev, note]);
    setNewestNoteId(note.id);
    if (newestTimerRef.current !== null) {
      window.clearTimeout(newestTimerRef.current);
    }
    newestTimerRef.current = window.setTimeout(() => {
      setNewestNoteId(null);
      newestTimerRef.current = null;
    }, 1600);
  };

  return (
    <NightBridgeScene>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
        <Wordmark href="/" size="sm" />
        <Link
          href="/auth?mode=signup"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#f5dfa4]/25 bg-[#e8c67c]/10 px-3.5 py-1.5 text-[11px] font-medium text-[#fae6b4] backdrop-blur-md transition hover:bg-[#e8c67c]/20"
        >
          <Sparkles className="h-3 w-3" />
          Claim your rail
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-between pb-10 pt-3">
        <div className="px-5 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#e8c67c]/85">
            Midnight Rail
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            @{handle}
          </h1>
          <p className="mt-2 text-xs text-slate-300/85 sm:text-sm">
            {unlocked && isPublic
              ? "Midnight has arrived. Tap any published lock to read it."
              : "Clip a 2026 memory or 2027 wish onto the rail. Sealed until midnight."}
          </p>

          <div className="mt-4 flex justify-center">
            <CountdownTimer
              unlockAtIso={unlockAtIso}
              unlockedInitially={unlocked}
              onUnlock={() => router.refresh()}
            />
          </div>
        </div>

        {/* Public bridge railing */}
        <section className="my-5 w-full max-w-4xl px-2 sm:px-6">
          <BridgeRail
            notes={notes}
            unlocked={unlocked}
            newestNoteId={newestNoteId}
            onSelectNote={(note) => setSelectedNote(note)}
            emptyMessage={`Be the first to clip a lock onto @${handle}'s rail`}
          />
        </section>

        {/* Bottom CTA */}
        <div className="flex w-full max-w-sm flex-col items-center gap-3 px-5">
          {acceptingNotes ? (
            <button
              type="button"
              onClick={() => setClipOpen(true)}
              className="gold-button flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition"
            >
              <Plus className="h-4 w-4" />
              Clip a Lock
            </button>
          ) : (
            <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-5 py-3 text-xs text-slate-300 backdrop-blur-md">
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              This rail is currently closed to new locks.
            </div>
          )}

          <p className="text-center text-[11px] text-slate-500">
            {notes.length === 1
              ? "1 lock clipped on this rail"
              : `${notes.length} locks clipped on this rail`}
          </p>
        </div>
      </main>

      <ClipLockModal
        handle={handle}
        open={clipOpen}
        onClose={() => setClipOpen(false)}
        onSubmitted={handleSubmitted}
      />

      <NoteDetailModal
        note={selectedNote}
        unlocked={unlocked}
        onClose={() => setSelectedNote(null)}
      />
    </NightBridgeScene>
  );
}
