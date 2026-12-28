# rail27

A mobile-first, installable Next.js PWA where friends clip time-locked messages (`memory`, `wish`, `note`) onto a love-lock bridge rail, sealed server-side until December 31, 2026 midnight IST (`2026-12-31T18:30:00Z`).

## Key Features

- **Zero-PII onboarding** — Handle + password only (no email required), hashed with `bcryptjs` (cost 12) and signed with stateless HMAC-SHA256 `HttpOnly` session cookies.
- **Server-side midnight lock** — Note `body` values are never selected or returned by API routes until server UTC time passes `UNLOCK_AT`. Missing `UNLOCK_AT` defaults to `2026-12-31T18:30:00.000Z`; invalid `UNLOCK_AT` strictly stays locked.
- **Routes:**
  - `/` — Full-bleed bridge landing page with quick access to claim or open a rail.
  - `/auth` — Create Rail (`signup`) and Open Rail (`login`) tabs.
  - `/w/[handle]` — Public bridge rail where friends clip collectible charms (`memory`, `wish`, `note`) with optional stickers. Published notes become readable only when `unlocked && is_public && is_published`.
  - `/dashboard` — Protected owner inbox with live countdown, visibility toggles, publish/delete controls, copy-link with fallback, and Story export.
  - `/admin` — Password-gated aggregate `COUNT(*)` stats screen (never queries note bodies).
- **Story Invite export** — Client-side 1080×1920 HTML5 Canvas PNG export with `/images/padlock_bridge.jpg` cover crop and a safe zone for Instagram's Link sticker.
- **Abuse protection & PWA** — IP-based rate limiting via `rate_limits` (with hidden honeypot on note submissions), security headers (including HSTS), and an installable shell-only service worker that never intercepts `/_next/*`, `/api/*`, `/dashboard`, `/admin`, or `/w/*`.

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript, Tailwind CSS v4)
- **Database:** Supabase Postgres (`@supabase/supabase-js`, server-only service role)
- **Auth & Validation:** `bcryptjs`, Node `crypto` (HMAC-SHA256), `zod`
- **Hosting:** Vercel

## Database Setup

Create these 3 tables in Supabase Postgres:

- **`users`**: `id` (uuid), `handle` (text unique, `^[a-z0-9-_]{3,24}$`), `password_hash` (text), `is_public` (bool default `false`), `accepting_notes` (bool default `true`), `created_at` (timestamptz)
- **`notes`**: `id` (uuid), `wall_owner_id` (uuid → `users.id`), `sender_name` (text 1–40), `prompt_type` (`'memory' | 'wish' | 'note'`), `body` (text 1–240), `sticker` (text nullable), `position_x` (real), `position_y` (real), `rotation` (real), `is_published` (bool default `false`), `created_at` (timestamptz)
- **`rate_limits`**: `id` (uuid), `ip_hash` (text), `wall_handle` (text), `created_at` (timestamptz)

Recommended performance indexes:

```sql
CREATE INDEX IF NOT EXISTS idx_notes_owner_created ON public.notes (wall_owner_id, created_at);
CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_created ON public.rate_limits (ip_hash, created_at);
```

## Local Development

```bash
npm install
cp .env.example .env.local   # fill in your Supabase & secret values
npm run dev
```

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (`https://...`). |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service role key used inside Next.js API routes and Server Components. |
| `ADMIN_SECRET` | Secret used for `/admin` authentication and HMAC cookie/IP signing (**minimum 32 characters required in production**). |
| `UNLOCK_AT` | ISO-8601 UTC unlock timestamp (default: `2026-12-31T18:30:00Z` — midnight IST). |

## Deployment (Vercel)

1. Import the `manasvigandhi-stack/rail27` repository into Vercel (Next.js preset).
2. Add all 4 environment variables above in **Project Settings → Environment Variables** (ensure `ADMIN_SECRET` is at least 32 characters).
3. Deploy and verify `/` and `/_next/static/css/*` load cleanly.

## Security & Privacy Notes

- No emails or personal contact information are collected.
- All database writes and reads run server-side using `SUPABASE_SERVICE_ROLE_KEY`; the key is never exposed to client bundles.
- Before `UNLOCK_AT`, `body` columns are omitted from API queries and responses.
- Rate limits store only HMAC-SHA256 hashed IP addresses, never raw IPs:
  - `/api/notes`: 5 submissions per 10 min (+ hidden honeypot)
  - `/api/auth/login`: 10 failed attempts per 10 min
  - `/api/auth/signup`: 5 signups per 10 min
