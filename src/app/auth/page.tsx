"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, KeyRound } from "lucide-react";
import { NightBridgeScene } from "@/components/NightBridgeScene";
import { Wordmark } from "@/components/Wordmark";

function AuthFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode =
    searchParams.get("mode") === "login" ? "login" : "signup";

  const [mode, setMode] = useState<"signup" | "login">(initialMode);
  const [handle, setHandle] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const normalizedHandle = handle.trim().toLowerCase();
    if (!/^[a-z0-9-_]{3,24}$/.test(normalizedHandle)) {
      setError(
        "Handle must be 3–24 characters (lowercase letters, numbers, hyphens, or underscores)."
      );
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: normalizedHandle, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Authentication failed. Please try again.");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="glass-panel w-full max-w-sm rounded-3xl p-6 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
      {/* Mode tabs */}
      <div className="mb-6 grid grid-cols-2 rounded-2xl border border-white/8 bg-[#040812]/80 p-1">
        <button
          type="button"
          onClick={() => {
            setMode("signup");
            setError(null);
          }}
          className={`rounded-xl py-2 text-xs font-semibold transition ${
            mode === "signup"
              ? "bg-[#e8c67c]/18 text-[#fae6b4] shadow-inner"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Create Rail
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError(null);
          }}
          className={`rounded-xl py-2 text-xs font-semibold transition ${
            mode === "login"
              ? "bg-[#e8c67c]/18 text-[#fae6b4] shadow-inner"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Open Rail
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="handle"
            className="mb-1.5 block text-xs font-medium text-slate-200"
          >
            Your rail handle
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500">
              @
            </span>
            <input
              id="handle"
              type="text"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="username"
              required
              maxLength={24}
              value={handle}
              onChange={(e) => setHandle(e.target.value.toLowerCase())}
              placeholder="midnight-ari"
              className="w-full rounded-xl border border-white/12 bg-[#040812]/85 py-2.5 pl-8 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#e8c67c]/60 focus:outline-none focus:ring-1 focus:ring-[#e8c67c]/40"
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            rail27/w/{handle.trim() || "your-handle"}
          </p>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-medium text-slate-200"
          >
            {mode === "signup" ? "Create password" : "Password"}
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="password"
              type="password"
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              required
              minLength={6}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-white/12 bg-[#040812]/85 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#e8c67c]/60 focus:outline-none focus:ring-1 focus:ring-[#e8c67c]/40"
            />
          </div>
        </div>

        {mode === "signup" && (
          <p className="text-center text-[11px] text-slate-400">
            Save your password to reopen this rail.
          </p>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="gold-button flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-60"
        >
          {loading
            ? mode === "signup"
              ? "Creating your rail..."
              : "Opening your rail..."
            : mode === "signup"
              ? "Create Rail"
              : "Open Rail"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </div>
  );
}

export default function AuthPage() {
  return (
    <NightBridgeScene>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
        <Wordmark href="/" size="md" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-5 pb-14">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Claim your midnight rail
          </h1>
        </div>

        <Suspense
          fallback={
            <div className="glass-panel h-[320px] w-full max-w-sm animate-pulse rounded-3xl" />
          }
        >
          <AuthFormInner />
        </Suspense>
      </main>
    </NightBridgeScene>
  );
}
