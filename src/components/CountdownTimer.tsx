"use client";

import { useEffect, useState } from "react";
import { Lock, Unlock } from "lucide-react";

interface CountdownTimerProps {
  unlockAtIso: string;
  unlockedInitially?: boolean;
  onUnlock?: () => void;
}

function computeRemaining(targetMs: number, nowMs: number) {
  const diff = Math.max(0, targetMs - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { diff, days, hours, minutes, seconds };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function CountdownTimer({
  unlockAtIso,
  unlockedInitially = false,
  onUnlock,
}: CountdownTimerProps) {
  const targetMs = new Date(unlockAtIso).getTime();
  const [remaining, setRemaining] = useState<{
    diff: number;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);
  const [didTrigger, setDidTrigger] = useState(unlockedInitially);

  useEffect(() => {
    const tick = () => {
      const next = computeRemaining(targetMs, Date.now());
      setRemaining(next);
      if (next.diff === 0 && !didTrigger) {
        setDidTrigger(true);
        onUnlock?.();
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetMs, didTrigger, onUnlock]);

  const isUnlocked = unlockedInitially || (remaining !== null && remaining.diff === 0);

  if (isUnlocked) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-200 backdrop-blur-md">
        <Unlock className="h-3.5 w-3.5 text-emerald-300" />
        <span>Midnight arrived — tap any lock to read it</span>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-center gap-2 rounded-2xl border border-[#f5dfa4]/18 bg-[#070d1d]/70 px-5 py-3 backdrop-blur-md">
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#e8c67c]/90">
        <Lock className="h-3 w-3" />
        <span>Unlocks Dec 31 · 12:00 AM IST</span>
      </div>
      <div className="flex items-baseline gap-3 font-mono text-xl font-semibold tracking-tight text-[#f7f4eb] sm:text-2xl">
        <TimeUnit value={remaining ? pad(remaining.days) : "--"} label="d" />
        <span className="text-slate-500">:</span>
        <TimeUnit value={remaining ? pad(remaining.hours) : "--"} label="h" />
        <span className="text-slate-500">:</span>
        <TimeUnit value={remaining ? pad(remaining.minutes) : "--"} label="m" />
        <span className="text-slate-500">:</span>
        <TimeUnit value={remaining ? pad(remaining.seconds) : "--"} label="s" />
      </div>
    </div>
  );
}

function TimeUnit({ value, label }: { value: string; label: string }) {
  return (
    <span className="inline-flex items-baseline gap-0.5">
      <span className="tabular-nums">{value}</span>
      <span className="text-[11px] font-normal uppercase text-slate-400">
        {label}
      </span>
    </span>
  );
}
