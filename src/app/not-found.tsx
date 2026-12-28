import Link from "next/link";
import { NightBridgeScene } from "@/components/NightBridgeScene";
import { Wordmark } from "@/components/Wordmark";

export default function NotFound() {
  return (
    <NightBridgeScene>
      <header className="mx-auto flex w-full max-w-5xl items-center px-5 py-5">
        <Wordmark href="/" size="sm" />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#e8c67c]">
          404 · Midnight Rail
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-white">
          We couldn&apos;t find that rail
        </h1>
        <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-400">
          This handle hasn&apos;t been claimed yet—or the link may have a typo.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link
            href="/auth?mode=signup"
            className="gold-button rounded-xl px-5 py-2.5 text-xs font-semibold transition"
          >
            Claim Your Rail
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs text-slate-200 hover:bg-white/[0.08]"
          >
            Go home
          </Link>
        </div>
      </main>
    </NightBridgeScene>
  );
}
