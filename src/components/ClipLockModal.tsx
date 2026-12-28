"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, EyeOff, Lock, Sparkles, X } from "lucide-react";
import {
  PROMPT_META,
  STICKERS,
  type DisplayNote,
  type PromptType,
} from "@/lib/types";
import { Padlock } from "./Padlock";

interface ClipLockModalProps {
  handle: string;
  open: boolean;
  onClose: () => void;
  onSubmitted: (note: DisplayNote) => void;
}

const PROMPT_OPTIONS: PromptType[] = ["memory", "wish", "note"];

export function ClipLockModal({
  handle,
  open,
  onClose,
  onSubmitted,
}: ClipLockModalProps) {
  const [senderName, setSenderName] = useState("");
  const [hideAuthor, setHideAuthor] = useState(false);
  const [promptType, setPromptType] = useState<PromptType>("memory");
  const [body, setBody] = useState("");
  const [sticker, setSticker] = useState<string | null>("✨");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const resetAndClose = () => {
    setSubmitted(false);
    setError(null);
    setSenderName("");
    setHideAuthor(false);
    setBody("");
    setPromptType("memory");
    setSticker("✨");
    setWebsite("");
    onClose();
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedName = senderName.trim();
    const trimmedBody = body.trim();

    if (!trimmedName) {
      setError("Please add your nickname.");
      return;
    }
    if (!trimmedBody) {
      setError("Write a short note before locking it.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handle,
          sender_name: trimmedName,
          hide_author: hideAuthor,
          prompt_type: promptType,
          body: trimmedBody,
          sticker,
          website,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not clip your lock. Please try again.");
        setSubmitting(false);
        return;
      }

      if (data.note) {
        onSubmitted(data.note as DisplayNote);
      }
      setSubmitted(true);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#02040a]/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clip-lock-title"
    >
      <div className="glass-panel animate-sheet-up relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl px-5 pb-7 pt-5 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:rounded-3xl">
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#f5dfa4]/35 bg-[#e8c67c]/15 text-[#f7e3a8]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-white">
              Your lock is sealed until midnight!
            </h2>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-300">
              It’s clipped onto{" "}
              <span className="font-medium text-[#f5dfa4]">@{handle}</span>’s
              bridge rail. Nobody can read it until Dec 31 midnight.
            </p>

            <div className="my-5">
              <Padlock
                senderName={
                  hideAuthor ? "Anonymous" : senderName.trim() || "you"
                }
                promptType={promptType}
                sticker={sticker}
                size="lg"
                animateSnap
              />
            </div>

            <div className="flex w-full flex-col gap-2.5">
              <Link
                href="/auth"
                className="gold-button flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition"
              >
                <Sparkles className="h-4 w-4" />
                Claim your own midnight rail
              </Link>
              <button
                type="button"
                onClick={resetAndClose}
                className="w-full rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
              >
                Back to @{handle}’s rail
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <h2
                id="clip-lock-title"
                className="text-lg font-semibold tracking-tight text-white"
              >
                Clip a lock onto @{handle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Your note stays sealed inside until midnight on Dec 31.
              </p>
            </div>

            {/* Live padlock preview */}
            <div className="flex justify-center rounded-2xl border border-white/8 bg-[#040710]/70 py-3">
              <Padlock
                senderName={
                  hideAuthor
                    ? "Anonymous"
                    : senderName.trim() || "your name"
                }
                promptType={promptType}
                sticker={sticker}
                size="md"
              />
            </div>

            {/* Hidden honeypot field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {/* Nickname */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="sender_name"
                  className="text-xs font-medium text-slate-200"
                >
                  Your nickname
                </label>
                <span className="text-[11px] text-slate-500">
                  {senderName.length}/40
                </span>
              </div>
              <input
                id="sender_name"
                type="text"
                maxLength={40}
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="e.g. Kabir"
                className="w-full rounded-xl border border-white/12 bg-[#040812]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#e8c67c]/60 focus:outline-none focus:ring-1 focus:ring-[#e8c67c]/40"
              />

              {/* Sender-controlled name privacy toggle */}
              <label className="mt-2.5 flex cursor-pointer items-start gap-2.5 rounded-xl border border-white/10 bg-[#040812]/60 px-3 py-2.5 transition hover:border-white/20">
                <input
                  type="checkbox"
                  checked={hideAuthor}
                  onChange={(e) => setHideAuthor(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-white/25 bg-[#0a1020] accent-[#d8ab57]"
                />
                <div className="min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
                    <EyeOff className="h-3.5 w-3.5 text-[#e8c67c]/85" />
                    Hide my name from other visitors
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-slate-400">
                    Only the rail owner will see your name. They can&apos;t
                    change this.
                  </span>
                </div>
              </label>
            </div>

            {/* Prompt picker */}
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-200">
                Choose a prompt
              </span>
              <div className="grid grid-cols-3 gap-2">
                {PROMPT_OPTIONS.map((type) => {
                  const active = promptType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setPromptType(type)}
                      className={`rounded-xl border px-2.5 py-2 text-center text-[11px] font-medium transition ${
                        active
                          ? "border-[#e8c67c]/65 bg-[#e8c67c]/18 text-[#fae6b4]"
                          : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                      }`}
                    >
                      {PROMPT_META[type].label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Message body */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="note_body"
                  className="text-xs font-medium text-slate-200"
                >
                  Message
                </label>
                <span className="text-[11px] text-slate-500">
                  {body.length}/240
                </span>
              </div>
              <textarea
                id="note_body"
                rows={3}
                maxLength={240}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={PROMPT_META[promptType].placeholder}
                className="w-full resize-none rounded-xl border border-white/12 bg-[#040812]/80 px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-[#e8c67c]/60 focus:outline-none focus:ring-1 focus:ring-[#e8c67c]/40"
              />
            </div>

            {/* Sticker picker */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-200">
                  Charm sticker <span className="text-slate-500">(optional)</span>
                </span>
                {sticker && (
                  <button
                    type="button"
                    onClick={() => setSticker(null)}
                    className="text-[11px] text-slate-400 hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {STICKERS.map((em) => {
                  const active = sticker === em;
                  return (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setSticker(active ? null : em)}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border text-base transition ${
                        active
                          ? "border-[#e8c67c]/75 bg-[#e8c67c]/20"
                          : "border-white/8 bg-white/[0.03] hover:bg-white/[0.08]"
                      }`}
                    >
                      {em}
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="gold-button flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {submitting ? "Sealing your lock..." : "Lock it on the rail"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
