"use client";

import { useEffect, useState } from "react";
import { ExternalLink, X } from "lucide-react";

export function InstagramBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof navigator === "undefined") return;
    const ua = navigator.userAgent || "";
    const isInstagram = /Instagram/i.test(ua);
    if (isInstagram) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <div className="relative z-50 border-b border-[#e8c67c]/20 bg-[#0b1326]/95 px-4 py-2 text-center text-xs text-[#dce3f2] backdrop-blur-md">
      <div className="mx-auto flex max-w-2xl items-center justify-center gap-2 pr-6">
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#e8c67c]" />
        <span>
          Opening from Instagram? Tap{" "}
          <strong className="font-semibold text-[#f7e3a8]">···</strong> and
          choose <strong className="font-semibold text-white">Open in browser</strong>{" "}
          (Safari or Chrome) for the best experience.
        </span>
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss browser tip"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
