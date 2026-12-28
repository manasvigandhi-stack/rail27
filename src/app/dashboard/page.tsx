"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Lock,
  LogOut,
  Shield,
} from "lucide-react";
import { BridgeRail } from "@/components/BridgeRail";
import { CountdownTimer } from "@/components/CountdownTimer";
import { NightBridgeScene } from "@/components/NightBridgeScene";
import { NoteDetailModal } from "@/components/NoteDetailModal";
import { StoryExportModal } from "@/components/StoryExportModal";
import { Wordmark } from "@/components/Wordmark";
import type { DashboardPayload, DisplayNote } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<DisplayNote | null>(null);
  const [copied, setCopied] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/auth?mode=login");
        return;
      }
      const json = (await res.json()) as DashboardPayload & { error?: string };
      if (!res.ok) {
        setError(json.error || "Could not load your dashboard.");
        return;
      }
      setData(json);
      setError(null);
    } catch {
      setError("Network error while loading your rail.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleCopyLink = async () => {
    if (!data) return;
    setActionError(null);
    const url = `${window.location.origin}/w/${data.user.handle}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      return;
    } catch {
      // Fallback for restricted/non-secure contexts
    }

    const textarea = document.createElement("textarea");
    textarea.value = url;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      const ok = document.execCommand("copy");
      if (ok) {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } else {
        setActionError("Could not copy link. Please copy it manually.");
      }
    } catch {
      setActionError("Could not copy link. Please copy it manually.");
    } finally {
      document.body.removeChild(textarea);
    }
  };

  const toggleSetting = async (field: "is_public" | "accepting_notes") => {
    if (!data || busy) return;
    setActionError(null);
    setBusy(true);
    const nextValue = !data.user[field];
    try {
      const res = await fetch("/api/dashboard/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextValue }),
      });
      if (res.ok) {
        setData({
          ...data,
          user: { ...data.user, [field]: nextValue },
        });
      } else {
        const json = await res.json().catch(() => ({}));
        setActionError(
          (json as { error?: string }).error || "Could not update setting."
        );
      }
    } catch {
      setActionError("Network error while updating setting.");
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePublish = async (note: DisplayNote) => {
    if (!data || busy) return;
    setActionError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_published: !note.is_published }),
      });
      if (res.ok) {
        const updated = data.notes.map((n) =>
          n.id === note.id ? { ...n, is_published: !n.is_published } : n
        );
        setData({ ...data, notes: updated });
        setSelectedNote({ ...note, is_published: !note.is_published });
      } else {
        const json = await res.json().catch(() => ({}));
        setActionError(
          (json as { error?: string }).error ||
            "Could not update lock visibility."
        );
      }
    } catch {
      setActionError("Network error while updating lock visibility.");
    } finally {
      setBusy(false);
    }
  };

  const handleHideAuthor = async (note: DisplayNote) => {
    if (!data || busy || note.hide_author) return;
    const ok = window.confirm(
      `Hide "${note.sender_name}" from public visitors? This cannot be undone.`
    );
    if (!ok) return;

    setActionError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hide_author: true }),
      });
      if (res.ok) {
        const updated = data.notes.map((n) =>
          n.id === note.id ? { ...n, hide_author: true } : n
        );
        setData({ ...data, notes: updated });
        setSelectedNote({ ...note, hide_author: true });
      } else {
        const json = await res.json().catch(() => ({}));
        setActionError(
          (json as { error?: string }).error ||
            "Could not hide sender name."
        );
      }
    } catch {
      setActionError("Network error while hiding sender name.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteNote = async (note: DisplayNote) => {
    if (!data || busy) return;
    const ok = window.confirm(`Delete lock from "${note.sender_name}"?`);
    if (!ok) return;

    setActionError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setData({
          ...data,
          notes: data.notes.filter((n) => n.id !== note.id),
        });
        setSelectedNote(null);
      } else {
        const json = await res.json().catch(() => ({}));
        setActionError(
          (json as { error?: string }).error || "Could not delete lock."
        );
      }
    } catch {
      setActionError("Network error while deleting lock.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <NightBridgeScene>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
        <Wordmark href="/" size="sm" />
        <div className="flex items-center gap-2">
          {data && (
            <Link
              href={`/w/${data.user.handle}`}
              className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/[0.08]"
            >
              View rail
              <ExternalLink className="h-3 w-3" />
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
          >
            <LogOut className="h-3 w-3" />
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center pb-12 pt-2">
        {loading ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-xs tracking-wide text-slate-400">
              Loading your midnight rail...
            </p>
          </div>
        ) : error || !data ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="text-sm text-rose-200">
              {error || "Unable to load your dashboard."}
            </p>
            <button
              type="button"
              onClick={() => void loadDashboard()}
              className="mt-4 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="px-5 text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#e8c67c]/85">
                Owner Inbox
              </p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
                @{data.user.handle}
              </h1>
              <div className="mt-4 flex justify-center">
                <CountdownTimer
                  unlockAtIso={data.unlock_at}
                  unlockedInitially={data.unlocked}
                  onUnlock={() => void loadDashboard()}
                />
              </div>
            </div>

            {/* Bridge rail with owner's locks */}
            <section className="my-4 w-full max-w-4xl px-2 sm:px-6">
              <BridgeRail
                notes={data.notes}
                unlocked={data.unlocked}
                onSelectNote={(n) => setSelectedNote(n)}
                emptyMessage="Share your link so friends can clip their first lock"
              />
            </section>

            {/* Share + Controls panel */}
            <section className="w-full max-w-2xl space-y-3 px-5">
              {actionError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/15 px-3.5 py-2.5 text-center text-xs text-rose-100 backdrop-blur-md">
                  {actionError}
                </div>
              )}

              {/* Primary Share Actions */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="gold-button flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Link copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy /w/{data.user.handle} link
                    </>
                  )}
                </button>

                <button
                  type="button"
                  aria-label="Upload Rail to Story"
                  onClick={() => setStoryOpen(true)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#f5dfa4]/28 bg-black/55 px-4 py-3 text-sm font-medium text-[#fae6b4] backdrop-blur-md transition hover:bg-black/70"
                >
                  <ImageIcon className="h-4 w-4" />
                  Upload Rail to Story
                </button>
              </div>

              {/* Wall settings toggles */}
              <div className="glass-panel grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void toggleSetting("accepting_notes")}
                  className="flex items-center justify-between rounded-xl border border-white/8 bg-[#040812]/65 px-3.5 py-3 text-left transition hover:border-white/16"
                >
                  <div className="flex items-center gap-2.5">
                    <Lock className="h-4 w-4 text-[#e8c67c]" />
                    <div>
                      <p className="text-xs font-medium text-white">
                        Accepting new locks
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {data.user.accepting_notes
                          ? "Friends can clip locks"
                          : "Rail is paused"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`h-5 w-9 rounded-full p-0.5 transition ${
                      data.user.accepting_notes
                        ? "bg-emerald-500/80"
                        : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                        data.user.accepting_notes
                          ? "translate-x-4"
                          : "translate-x-0"
                      }`}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void toggleSetting("is_public")}
                  className="flex items-center justify-between rounded-xl border border-white/8 bg-[#040812]/65 px-3.5 py-3 text-left transition hover:border-white/16"
                >
                  <div className="flex items-center gap-2.5">
                    {data.user.is_public ? (
                      <Globe className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Shield className="h-4 w-4 text-slate-400" />
                    )}
                    <div>
                      <p className="text-xs font-medium text-white">
                        Public rail visibility
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {data.user.is_public
                          ? "Published notes readable after unlock"
                          : "All notes stay private"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`h-5 w-9 rounded-full p-0.5 transition ${
                      data.user.is_public ? "bg-emerald-500/80" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                        data.user.is_public ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </span>
                </button>
              </div>

              <p className="text-center text-[11px] text-slate-500">
                {data.notes.length === 1
                  ? "1 lock on your rail"
                  : `${data.notes.length} locks on your rail`}{" "}
                ·{" "}
                {data.unlocked
                  ? "Tap any lock to read, publish, or delete."
                  : "Message contents remain locked on the server until Dec 31 midnight."}
              </p>
            </section>
          </>
        )}
      </main>

      <NoteDetailModal
        note={selectedNote}
        unlocked={data?.unlocked ?? false}
        isOwner
        busy={busy}
        onClose={() => setSelectedNote(null)}
        onTogglePublish={handleTogglePublish}
        onHideAuthor={handleHideAuthor}
        onDelete={handleDeleteNote}
      />

      {data && (
        <StoryExportModal
          open={storyOpen}
          onClose={() => setStoryOpen(false)}
          handle={data.user.handle}
          lockCount={data.notes.length}
        />
      )}
    </NightBridgeScene>
  );
}
