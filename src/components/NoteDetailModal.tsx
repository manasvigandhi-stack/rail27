"use client";

import React from "react";
import { Eye, EyeOff, Lock, Trash2, X } from "lucide-react";
import { PROMPT_META, type DisplayNote } from "@/lib/types";
import { Padlock } from "./Padlock";

interface NoteDetailModalProps {
  note: DisplayNote | null;
  unlocked: boolean;
  isOwner?: boolean;
  onClose: () => void;
  onTogglePublish?: (note: DisplayNote) => Promise<void>;
  onHideAuthor?: (note: DisplayNote) => Promise<void>;
  onDelete?: (note: DisplayNote) => Promise<void>;
  busy?: boolean;
}

export function NoteDetailModal({
  note,
  unlocked,
  isOwner = false,
  onClose,
  onTogglePublish,
  onHideAuthor,
  onDelete,
  busy = false,
}: NoteDetailModalProps) {
  if (!note) return null;

  const canReadBody = typeof note.body === "string" && note.body.length > 0;
  const displaySender =
    !isOwner && (note.hide_author || !note.sender_name?.trim())
      ? "Anonymous"
      : note.sender_name || "Anonymous";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#02040a]/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-panel animate-sheet-up relative w-full max-w-sm rounded-t-3xl px-5 pb-7 pt-5 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:rounded-3xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lock details"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <Padlock
            senderName={displaySender}
            promptType={note.prompt_type}
            sticker={note.sticker}
            isPublished={note.is_published}
            isSealed={!canReadBody}
            size="md"
          />

          <div className="mt-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#e8c67c]/90">
            {PROMPT_META[note.prompt_type].label}
          </div>
          <h3 className="mt-1 text-lg font-semibold text-white">
            From {displaySender}
          </h3>
          {isOwner && note.hide_author && (
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
              <EyeOff className="h-3 w-3 text-[#e8c67c]/85" />
              Hidden from public
            </span>
          )}
        </div>

        <div className="mt-4 rounded-2xl border border-white/10 bg-[#040812]/80 p-4 text-center">
          {canReadBody ? (
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[#f2f4fa]">
              {note.body}
            </p>
          ) : (
            <div className="flex flex-col items-center gap-2 py-2 text-slate-400">
              <Lock className="h-5 w-5 text-[#e8c67c]/80" />
              <p className="text-xs leading-relaxed">
                {unlocked
                  ? "This lock is kept private by the rail owner."
                  : "Sealed until Dec 31 midnight. Check back when the clock strikes twelve."}
              </p>
            </div>
          )}
        </div>

        {isOwner && (
          <div className="mt-4 flex flex-col gap-2">
            {unlocked && onTogglePublish && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onTogglePublish(note)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e8c67c]/35 bg-[#e8c67c]/12 px-4 py-2.5 text-xs font-medium text-[#fae6b4] transition hover:bg-[#e8c67c]/20 disabled:opacity-50"
              >
                {note.is_published ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide from public rail
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Publish on public rail
                  </>
                )}
              </button>
            )}

            {!note.hide_author && onHideAuthor && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onHideAuthor(note)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/14 bg-white/[0.05] px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:border-[#e8c67c]/35 hover:bg-white/[0.09] hover:text-[#fae6b4] disabled:opacity-50"
              >
                <EyeOff className="h-3.5 w-3.5" />
                Hide sender name from public
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onDelete(note)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete lock
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
