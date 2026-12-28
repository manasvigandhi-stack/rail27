"use client";

import React from "react";
import type { DisplayNote } from "@/lib/types";
import { Padlock } from "./Padlock";

interface BridgeRailProps {
  notes: DisplayNote[];
  unlocked: boolean;
  onSelectNote?: (note: DisplayNote) => void;
  newestNoteId?: string | null;
  emptyMessage?: string;
  compact?: boolean;
}

export function BridgeRail({
  notes,
  unlocked,
  onSelectNote,
  newestNoteId = null,
  emptyMessage = "No locks clipped yet.",
  compact = false,
}: BridgeRailProps) {
  // Expand rail width softly on dense walls so mobile users can pan horizontally
  const minWidthPx = Math.max(360, notes.length * 92);

  return (
    <div className="relative w-full">
      <div className="no-scrollbar relative w-full overflow-x-auto overflow-y-visible pb-6 pt-4">
        <div
          className={`relative mx-auto w-full rounded-2xl border border-white/15 bg-black/35 backdrop-blur-[3px] ${
            compact ? "h-[250px]" : "h-[330px] sm:h-[360px]"
          }`}
          style={{
            minWidth: notes.length > 4 ? `${minWidthPx}px` : "100%",
          }}
        >

          {/* Vertical metallic bridge stanchions */}
          {[8, 36, 64, 92].map((pct) => (
            <div
              key={pct}
              className="bridge-post pointer-events-none absolute top-[18%] h-[82%] w-3 rounded-t-sm opacity-90"
              style={{ left: `${pct}%`, transform: "translateX(-50%)" }}
              aria-hidden="true"
            >
              <span className="absolute left-1/2 top-4 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-amber-100/25" />
              <span className="absolute left-1/2 bottom-8 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-amber-100/18" />
            </div>
          ))}

          {/* Top main metallic handrail */}
          <div
            className="bridge-rail-top pointer-events-none absolute inset-x-0 top-[26%] z-10 h-4 rounded-full"
            aria-hidden="true"
          />

          {/* Secondary lower metallic wire bar */}
          <div
            className="bridge-rail-bar pointer-events-none absolute inset-x-0 top-[60%] z-0 h-2.5 rounded-full opacity-95"
            aria-hidden="true"
          />

          {/* Bottom anchor bar */}
          <div
            className="bridge-rail-bar pointer-events-none absolute inset-x-0 top-[86%] z-0 h-2 rounded-full opacity-70"
            aria-hidden="true"
          />

          {/* Empty state badge */}
          {notes.length === 0 && (
            <div className="pointer-events-none absolute inset-x-0 top-[46%] z-20 flex justify-center px-4">
              <div className="rounded-full border border-[#f5dfa4]/20 bg-[#121012]/80 px-4 py-2 text-xs tracking-wide text-stone-200/85 backdrop-blur-md">
                {emptyMessage}
              </div>
            </div>
          )}

          {/* Clipped foreground spotlighted charms */}
          {notes.map((note, idx) => {
            const leftPct = Math.min(94, Math.max(6, note.position_x));
            const attachLower = note.position_y > 54;
            const topPct = attachLower ? 48 : 17;
            const size = compact ? "sm" : "md";

            return (
              <div
                key={note.id}
                className="absolute z-20 -translate-x-1/2 transition-transform duration-300 hover:z-30"
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  zIndex: newestNoteId === note.id ? 35 : 20 + (idx % 5),
                }}
              >
                <div className="relative">
                  {/* Subtle spotlight rim glow behind interactive locks */}
                  <div
                    className="pointer-events-none absolute inset-2 -z-10 rounded-full bg-[#f5d388]/20 blur-lg"
                    aria-hidden="true"
                  />
                  <Padlock
                    senderName={note.sender_name || "Anonymous"}
                    promptType={note.prompt_type}
                    sticker={note.sticker}
                    rotation={note.rotation}
                    isPublished={note.is_published}
                    isSealed={!unlocked}
                    size={size}
                    animateSnap={newestNoteId === note.id}
                    onClick={onSelectNote ? () => onSelectNote(note) : undefined}
                    className="brightness-105 contrast-105"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
