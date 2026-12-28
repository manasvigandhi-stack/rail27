import React from "react";
import Link from "next/link";

interface WordmarkProps {
  href?: string;
  size?: "sm" | "md" | "lg";
}

export function Wordmark({ href = "/", size = "md" }: WordmarkProps) {
  const uid = React.useId().replace(/:/g, "");
  const sizes = {
    sm: { text: "text-base tracking-[-0.03em]", keyW: 26, keyH: 14 },
    md: { text: "text-xl tracking-[-0.035em]", keyW: 32, keyH: 17 },
    lg: { text: "text-3xl tracking-[-0.04em]", keyW: 42, keyH: 22 },
  };
  const cfg = sizes[size];

  const inner = (
    <span
      className={`inline-flex items-center gap-2 font-semibold lowercase text-[#f4f6fb] ${cfg.text}`}
    >
      {/* Ornate vintage/editorial brass key mark */}
      <svg
        viewBox="0 0 64 34"
        width={cfg.keyW}
        height={cfg.keyH}
        className="shrink-0 drop-shadow-[0_0_10px_rgba(232,198,124,0.45)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`key-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7df" />
            <stop offset="32%" stopColor="#f0d28c" />
            <stop offset="72%" stopColor="#c79543" />
            <stop offset="100%" stopColor="#7c561c" />
          </linearGradient>
        </defs>

        {/* Ornate filigree bow */}
        <circle
          cx="14"
          cy="17"
          r="10.5"
          fill="none"
          stroke={`url(#key-gold-${uid})`}
          strokeWidth="3.2"
        />
        <circle
          cx="14"
          cy="17"
          r="4.2"
          fill="none"
          stroke={`url(#key-gold-${uid})`}
          strokeWidth="1.6"
        />
        <circle cx="14" cy="5.2" r="1.8" fill={`url(#key-gold-${uid})`} />
        <circle cx="14" cy="28.8" r="1.8" fill={`url(#key-gold-${uid})`} />
        <circle cx="2.5" cy="17" r="1.6" fill={`url(#key-gold-${uid})`} />

        {/* Beaded collar */}
        <rect
          x="24.5"
          y="12.2"
          width="3.6"
          height="9.6"
          rx="1.6"
          fill={`url(#key-gold-${uid})`}
        />

        {/* Tapered shaft */}
        <rect
          x="27.5"
          y="15.1"
          width="33"
          height="3.8"
          rx="1.8"
          fill={`url(#key-gold-${uid})`}
        />

        {/* Ornate notched teeth */}
        <path
          d="M47 18.8 V25.5 H50.8 V21.8 H53.6 V26.8 H58 V18.8 Z"
          fill={`url(#key-gold-${uid})`}
        />

        {/* Subtle ivory sheen along top of shaft */}
        <line
          x1="29"
          y1="16"
          x2="58.5"
          y2="16"
          stroke="rgba(255,250,232,0.58)"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </svg>

      <span>
        rail<span className="text-[#e8c67c]">27</span>
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link
      href={href}
      className="inline-flex items-center transition hover:opacity-90"
    >
      {inner}
    </Link>
  );
}
