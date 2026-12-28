"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";

interface StoryExportModalProps {
  open: boolean;
  onClose: () => void;
  handle: string;
  lockCount: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  targetW: number,
  targetH: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const targetRatio = targetW / targetH;
  let drawW = targetW;
  let drawH = targetH;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > targetRatio) {
    drawH = targetH;
    drawW = targetH * imgRatio;
    offsetX = (targetW - drawW) / 2;
  } else {
    drawW = targetW;
    drawH = targetW / imgRatio;
    offsetY = (targetH - drawH) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

export function StoryExportModal({
  open,
  onClose,
  handle,
  lockCount,
}: StoryExportModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    let cancelled = false;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    const render = (bgImage: HTMLImageElement | null) => {
      if (cancelled) return;

      // Dark fallback background
      ctx.fillStyle = "#0c0a0b";
      ctx.fillRect(0, 0, W, H);

      // Real full-bleed bridge photo cover-cropped to 1080x1920
      if (bgImage) {
        drawImageCover(ctx, bgImage, W, H);
      }

      // Wordmark at top
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
      ctx.shadowBlur = 16;
      ctx.textAlign = "center";
      ctx.fillStyle = "#f4f6fb";
      ctx.font = "700 62px Inter, system-ui, sans-serif";
      ctx.fillText("rail27", W / 2, 240);
      ctx.restore();
      ctx.textAlign = "center";

      // Center frosted dark-glass invite card
      ctx.save();
      ctx.fillStyle = "rgba(8, 7, 10, 0.58)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, 110, 620, W - 220, 490, 48);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#f7e3a8";
      ctx.font = "600 28px Inter, system-ui, sans-serif";
      ctx.fillText("UNLOCKS DEC 31 · 12:00 AM IST", W / 2, 725);

      ctx.fillStyle = "#ffffff";
      ctx.font = "700 78px Inter, system-ui, sans-serif";
      ctx.fillText(`@${handle}`, W / 2, 835);

      ctx.fillStyle = "rgba(235, 232, 226, 0.9)";
      ctx.font = "400 36px Inter, system-ui, sans-serif";
      ctx.fillText("Lock a wish or 2026 memory", W / 2, 926);

      // Lock count pill inside card
      ctx.fillStyle = "rgba(232, 198, 124, 0.16)";
      ctx.strokeStyle = "rgba(247, 227, 168, 0.35)";
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, W / 2 - 205, 1005, 410, 62, 31);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fae6b4";
      ctx.font = "600 26px Inter, system-ui, sans-serif";
      const countLabel =
        lockCount === 1
          ? "1 lock sealed on this rail"
          : `${lockCount} locks sealed on this rail`;
      ctx.fillText(countLabel, W / 2, 1045);

      // Instagram Link sticker safe zone box
      ctx.save();
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = "rgba(247, 227, 168, 0.58)";
      ctx.lineWidth = 3;
      ctx.fillStyle = "rgba(10, 9, 12, 0.68)";
      drawRoundedRect(ctx, 190, 1410, 700, 185, 32);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "rgba(235, 228, 220, 0.85)";
      ctx.font = "500 26px Inter, system-ui, sans-serif";
      ctx.fillText("PLACE INSTAGRAM LINK STICKER HERE", W / 2, 1492);
      ctx.fillStyle = "#f7e3a8";
      ctx.font = "600 30px Inter, system-ui, sans-serif";
      ctx.fillText(`/w/${handle}`, W / 2, 1544);

      // Bottom footer
      ctx.fillStyle = "rgba(218, 212, 206, 0.78)";
      ctx.font = "400 26px Inter, system-ui, sans-serif";
      ctx.fillText("rail27", W / 2, 1790);

      canvas.toBlob((blob) => {
        if (cancelled || !blob) return;
        const nextUrl = URL.createObjectURL(blob);
        if (blobUrlRef.current) {
          URL.revokeObjectURL(blobUrlRef.current);
        }
        blobUrlRef.current = nextUrl;
        setBlobUrl(nextUrl);
      }, "image/png");
    };

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => render(img);
    img.onerror = () => render(null);
    img.src = "/images/padlock_bridge.jpg";

    return () => {
      cancelled = true;
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
      setBlobUrl(null);
    };
  }, [open, handle, lockCount]);

  if (!open) return null;

  const handleDownload = () => {
    if (!blobUrl) return;
    const link = document.createElement("a");
    link.download = `rail27-${handle}-story.png`;
    link.href = blobUrl;
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02040a]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Story Invite"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-panel animate-sheet-up relative w-full max-w-sm rounded-3xl p-5 shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close story export"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <h3 className="text-base font-semibold text-white">
          Story Invite
        </h3>
        <p className="mt-0.5 text-xs text-slate-400">
          Includes a safe zone at the bottom for Instagram’s Link sticker.
        </p>

        <div className="my-4 flex justify-center">
          <canvas
            ref={canvasRef}
            className="h-[380px] w-auto rounded-2xl border border-white/15 shadow-2xl"
          />
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={!blobUrl}
          className="gold-button flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Download PNG Story
        </button>
      </div>
    </div>
  );
}
