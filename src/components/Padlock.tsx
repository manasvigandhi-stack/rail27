"use client";

import React from "react";
import type { PromptType } from "@/lib/types";

interface PadlockProps {
  senderName: string;
  promptType: PromptType;
  sticker?: string | null;
  rotation?: number;
  isPublished?: boolean;
  isSealed?: boolean;
  size?: "sm" | "md" | "lg";
  animateSnap?: boolean;
  onClick?: () => void;
  className?: string;
}

const PROMPT_BADGE: Record<PromptType, string> = {
  memory: "26 mem",
  wish: "27 wish",
  note: "note",
};

/**
 * Collectible midnight-bridge charms clipped to the horizontal railing:
 * - memory → Wax-seal brass medallion
 * - wish   → Slim crescent locket cradling an ivory pearl
 * - note   → Etched brass lantern tag
 */
export function Padlock({
  senderName,
  promptType,
  sticker,
  rotation = 0,
  isPublished = false,
  isSealed = true,
  size = "md",
  animateSnap = false,
  onClick,
  className = "",
}: PadlockProps) {
  const uid = React.useId().replace(/:/g, "");
  const dims =
    size === "sm"
      ? "w-[86px]"
      : size === "lg"
        ? "w-[144px]"
        : "w-[108px]";

  // Text overlay position tuned to sit cleanly inside each silhouette
  const labelTopClass =
    promptType === "memory"
      ? "top-[49%]"
      : promptType === "wish"
        ? "top-[51%]"
        : "top-[47%]";

  const content = (
    <div
      className={`group relative flex select-none flex-col items-center ${dims} ${className}`}
      style={
        {
          "--lock-rot": `${rotation}deg`,
          transform: animateSnap ? undefined : `rotate(${rotation}deg)`,
          transformOrigin: "50% 14%",
        } as React.CSSProperties
      }
    >
      {/* Subtle warm ambient rim glow */}
      <div
        className="pointer-events-none absolute top-[34%] h-[58%] w-[78%] rounded-full bg-[#e8c67c]/18 blur-xl transition duration-300 group-hover:bg-[#f7e2a8]/34"
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 120 154"
        width="108"
        height="138"
        className="relative z-10 h-auto w-full drop-shadow-[0_14px_22px_rgba(0,0,0,0.75)] transition duration-300 group-hover:-translate-y-0.5 group-hover:drop-shadow-[0_18px_28px_rgba(232,198,124,0.34)]"
        aria-hidden="true"
      >
        <defs>
          {/* Champagne-gold & ivory metallic gradient */}
          <linearGradient id={`gold-${uid}`} x1="12%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor="#fff6dc" />
            <stop offset="22%" stopColor="#f2d99a" />
            <stop offset="56%" stopColor="#cf9e4c" />
            <stop offset="86%" stopColor="#946825" />
            <stop offset="100%" stopColor="#6c4916" />
          </linearGradient>

          {/* Soft ivory sheen for highlights */}
          <linearGradient id={`ivory-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbef" stopOpacity="0.92" />
            <stop offset="48%" stopColor="#f3dfb0" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#6e4b16" stopOpacity="0.38" />
          </linearGradient>

          {/* Fine silver-steel ring clasp */}
          <linearGradient id={`ring-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8391aa" />
            <stop offset="32%" stopColor="#f0f4fc" />
            <stop offset="68%" stopColor="#7786a1" />
            <stop offset="100%" stopColor="#353f52" />
          </linearGradient>

          {/* Subtle engraved dark interior */}
          <radialGradient id={`recess-${uid}`} cx="50%" cy="38%" r="65%">
            <stop offset="0%" stopColor="#fdf1cf" stopOpacity="0.28" />
            <stop offset="70%" stopColor="#a07229" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#462e0b" stopOpacity="0.38" />
          </radialGradient>
        </defs>

        {/* Hanging clasp & jump ring clipped onto bridge rail */}
        <g>
          {/* Upper clip arch */}
          <path
            d="M49 26 C49 12 71 12 71 26"
            fill="none"
            stroke={`url(#ring-${uid})`}
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          {/* Tiny circular jump ring */}
          <circle
            cx="60"
            cy="31"
            r="8.2"
            fill="none"
            stroke={`url(#ring-${uid})`}
            strokeWidth="3.6"
          />
          {/* Tiny connector bail */}
          <rect
            x="55.5"
            y="36.5"
            width="9"
            height="8.5"
            rx="2.5"
            fill={`url(#gold-${uid})`}
            stroke="rgba(255,248,225,0.55)"
            strokeWidth="0.9"
          />
        </g>

        {promptType === "memory" && (
          /* WAX-SEAL MEDALLION */
          <g>
            {/* Organic scalloped wax edge */}
            <path
              d="M60 44
                 C69 43, 76 47, 83 51
                 C91 55, 97 62, 100 71
                 C103 80, 103 90, 99 99
                 C96 108, 89 116, 81 121
                 C73 126, 65 128, 56 127
                 C46 126, 36 122, 29 115
                 C22 108, 17 98, 17 88
                 C17 78, 20 68, 26 60
                 C33 52, 41 47, 50 45
                 C54 44, 57 44, 60 44 Z"
              fill={`url(#gold-${uid})`}
              stroke="rgba(255,248,224,0.55)"
              strokeWidth="1.2"
            />
            {/* Soft metallic bevel ring */}
            <circle
              cx="60"
              cy="86"
              r="34"
              fill={`url(#recess-${uid})`}
              stroke="rgba(96,64,16,0.32)"
              strokeWidth="1.4"
            />
            <circle
              cx="60"
              cy="86"
              r="29.5"
              fill="none"
              stroke="rgba(255,248,225,0.46)"
              strokeWidth="0.9"
              strokeDasharray="2 3"
            />
            {/* Delicate 4-point star emblem above name */}
            <path
              d="M60 59 L61.7 64 L66.5 65.5 L61.7 67 L60 72 L58.3 67 L53.5 65.5 L58.3 64 Z"
              fill="rgba(52,34,10,0.62)"
            />
            {/* Subtle sealed dot at bottom */}
            <circle
              cx="60"
              cy="108"
              r={isSealed ? 2.4 : 1.8}
              fill={isSealed ? "#3b2609" : "rgba(59,38,9,0.4)"}
            />
          </g>
        )}

        {promptType === "wish" && (
          /* SLIM CRESCENT LOCKET */
          <g>
            {/* Outer rounded-oval locket frame */}
            <ellipse
              cx="60"
              cy="89"
              rx="39"
              ry="43"
              fill={`url(#gold-${uid})`}
              stroke="rgba(255,248,224,0.62)"
              strokeWidth="1.3"
            />
            {/* Sculpted crescent rim highlight along left edge */}
            <path
              d="M46 53 C28 65, 25 103, 45 122 C35 106, 36 70, 46 53 Z"
              fill={`url(#ivory-${uid})`}
              opacity="0.72"
            />
            {/* Inner recessed oval chamber */}
            <ellipse
              cx="60"
              cy="89"
              rx="31"
              ry="35"
              fill={`url(#recess-${uid})`}
              stroke="rgba(96,64,16,0.34)"
              strokeWidth="1.1"
            />
            {/* Crescent motif carved at crown */}
            <path
              d="M65 62 A8.5 8.5 0 1 0 65 75 A6.6 6.6 0 1 1 65 62 Z"
              fill="rgba(48,31,8,0.62)"
            />
            {/* Tiny ivory pearl accent */}
            <circle cx="67" cy="68.5" r="2.2" fill="#fff7e2" opacity="0.92" />
            {/* Tiny etched flourish line below label */}
            <path
              d="M48 110 Q60 115 72 110"
              fill="none"
              stroke="rgba(68,44,11,0.4)"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            {isSealed && (
              <circle cx="60" cy="117" r="2.1" fill="#3a2508" opacity="0.78" />
            )}
          </g>
        )}

        {promptType === "note" && (
          /* ETCHED BRASS LANTERN TAG */
          <g>
            {/* Chamfered octagonal lantern body */}
            <polygon
              points="40,44 80,44 96,60 96,120 80,136 40,136 24,120 24,60"
              fill={`url(#gold-${uid})`}
              stroke="rgba(255,248,225,0.58)"
              strokeWidth="1.3"
            />
            {/* Inner bevel frame */}
            <polygon
              points="43,51 77,51 89,63 89,117 77,129 43,129 31,117 31,63"
              fill={`url(#recess-${uid})`}
              stroke="rgba(90,59,14,0.34)"
              strokeWidth="1.1"
            />
            {/* Corner brass rivets */}
            <circle cx="38" cy="58" r="1.7" fill="#4f3510" opacity="0.6" />
            <circle cx="82" cy="58" r="1.7" fill="#4f3510" opacity="0.6" />
            <circle cx="38" cy="122" r="1.7" fill="#4f3510" opacity="0.6" />
            <circle cx="82" cy="122" r="1.7" fill="#4f3510" opacity="0.6" />
            {/* Minimal lantern flame diamond */}
            <path
              d="M60 57 L64 64 L60 70 L56 64 Z"
              fill="rgba(54,35,9,0.58)"
            />
            {/* Tiny slit keyhole / bar at bottom */}
            <rect
              x="53"
              y="113"
              width="14"
              height="3.2"
              rx="1.6"
              fill="#3b2609"
              opacity={isSealed ? 0.78 : 0.35}
            />
          </g>
        )}
      </svg>

      {/* Sticker ornament pinned at corner */}
      {sticker && (
        <span
          className="absolute right-[3%] top-[28%] z-20 flex h-6.5 w-6.5 items-center justify-center rounded-full border border-[#f8e4a8]/45 bg-[#091020]/92 text-[13px] shadow-[0_4px_12px_rgba(0,0,0,0.7)]"
          aria-hidden="true"
        >
          {sticker}
        </span>
      )}

      {/* Published indicator dot */}
      {isPublished && (
        <span
          className="absolute left-[6%] top-[30%] z-20 h-2.5 w-2.5 rounded-full border border-[#0b1222] bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]"
          title="Published on public rail"
        />
      )}

      {/* Engraved text overlay */}
      <div
        className={`pointer-events-none absolute inset-x-[22%] ${labelTopClass} z-20 flex flex-col items-center text-center leading-tight`}
      >
        <span className="max-w-full truncate text-[9.5px] font-bold uppercase tracking-[0.07em] text-[#281a06]/95">
          {senderName}
        </span>
        <span className="mt-0.5 text-[7.8px] font-semibold uppercase tracking-[0.14em] text-[#4b320d]/82">
          {PROMPT_BADGE[promptType]}
        </span>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`cursor-pointer rounded-2xl border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e3a8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050811] ${
          animateSnap ? "animate-lock-snap" : ""
        }`}
        aria-label={`Open charm from ${senderName}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={animateSnap ? "animate-lock-snap" : ""}>{content}</div>
  );
}
