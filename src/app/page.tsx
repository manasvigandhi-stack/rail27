import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { NightBridgeScene } from "@/components/NightBridgeScene";
import { Wordmark } from "@/components/Wordmark";

export default function LandingPage() {
  return (
    <NightBridgeScene>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
        <Wordmark href="/" size="md" />
        <Link
          href="/auth?mode=login"
          className="rounded-full border border-white/15 bg-black/45 px-4 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-md transition hover:border-white/30 hover:bg-black/60"
        >
          Log In
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 pb-12 pt-4">
        {/* Centered frosted dark-glass hero card floating over the real bridge photo */}
        <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-black/55 px-7 py-10 text-center shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-md sm:px-10 sm:py-12">
          <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#f5dfa4]/30 bg-black/45 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#f7e3a8]">
            <Lock className="h-3 w-3" />
            UNLOCKS DEC 31 · 12:00 AM IST
          </div>

          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
            Your midnight bridge for{" "}
            <span className="bg-gradient-to-r from-[#fae7b2] via-[#e2b45d] to-[#c48f36] bg-clip-text text-transparent">
              2026
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-slate-200/90 sm:text-base">
            Lock a wish or 2026 memory onto your midnight rail.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/auth?mode=signup"
              className="gold-button flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition sm:w-auto"
            >
              Claim Your Rail
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/auth?mode=login"
              className="flex w-full items-center justify-center rounded-xl border border-white/18 bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/16 sm:w-auto"
            >
              Log In
            </Link>
          </div>
        </div>
      </main>

      <footer className="px-6 pb-6 text-center text-[11px] tracking-wide text-slate-200/70 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
        Every lock stays sealed until midnight · Dec 31
      </footer>
    </NightBridgeScene>
  );
}
