"use client";

import React, { useCallback, useEffect, useState } from "react";
import { KeyRound, LogOut, RefreshCw, ShieldCheck } from "lucide-react";
import { NightBridgeScene } from "@/components/NightBridgeScene";
import { Wordmark } from "@/components/Wordmark";
import type { AdminStats } from "@/lib/types";

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [checking, setChecking] = useState(true);
  const [secret, setSecret] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (res.status === 401) {
        setStats(null);
        return;
      }
      const data = await res.json();
      if (res.ok && data.stats) {
        setStats(data.stats as AdminStats);
      }
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Invalid password.");
        return;
      }
      setSecret("");
      await fetchStats();
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setStats(null);
  }

  return (
    <NightBridgeScene>
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-5 sm:px-8">
        <Wordmark href="/" size="sm" />
        {stats && (
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-white/[0.08]"
          >
            <LogOut className="h-3 w-3" />
            Lock admin
          </button>
        )}
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 pb-16">
        {checking ? (
          <p className="text-xs text-slate-400">Checking access...</p>
        ) : !stats ? (
          <div className="glass-panel w-full max-w-sm rounded-3xl p-6 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
            <div className="mb-4 flex items-center gap-2 text-[#fae6b4]">
              <ShieldCheck className="h-5 w-5" />
              <h1 className="text-base font-semibold text-white">
                Admin Stats Gate
              </h1>
            </div>
            <p className="mb-4 text-xs text-slate-400">
              Aggregate counts only. Private note messages are never queried or
              displayed here.
            </p>
            <form onSubmit={handleLogin} className="space-y-3">
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-white/12 bg-[#040812]/85 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#e8c67c]/60 focus:outline-none"
                />
              </div>
              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="gold-button w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60"
              >
                {submitting ? "Verifying..." : "Unlock stats"}
              </button>
            </form>
          </div>
        ) : (
          <div className="w-full space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#e8c67c]">
                  Aggregate Telemetry
                </p>
                <h1 className="text-2xl font-semibold text-white">
                  rail27 Overview
                </h1>
              </div>
              <button
                type="button"
                onClick={() => void fetchStats()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-xs text-slate-200 hover:bg-white/[0.08]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard label="Total users" value={stats.totalUsers} />
              <StatCard label="Public rails" value={stats.publicWalls} />
              <StatCard label="Private rails" value={stats.privateWalls} />
              <StatCard label="Active rails" value={stats.activeWalls} />
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
                Total locks by prompt type ({stats.totalNotes})
              </h2>
              <div className="grid grid-cols-3 gap-3">
                <StatCard
                  label="2026 memory"
                  value={stats.byPromptType.memory}
                  compact
                />
                <StatCard
                  label="2027 wish"
                  value={stats.byPromptType.wish}
                  compact
                />
                <StatCard
                  label="just a note"
                  value={stats.byPromptType.note}
                  compact
                />
              </div>
            </div>

            <p className="text-center text-[11px] text-slate-500">
              Zero-content view · Only SQL COUNT(*) aggregates are queried.
            </p>
          </div>
        )}
      </main>
    </NightBridgeScene>
  );
}

function StatCard({
  label,
  value,
  compact = false,
}: {
  label: string;
  value: number;
  compact?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-[#050a18]/75 ${
        compact ? "p-3.5" : "p-4"
      }`}
    >
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-[#f7e3a8]">
        {value.toLocaleString()}
      </p>
    </div>
  );
}
