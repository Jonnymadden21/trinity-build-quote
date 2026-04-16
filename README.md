# Trinity Build-a-Quote

A Next.js configurator for Trinity Automation — lets customers and reps build
detailed quotes for any Trinity machine (Ai, AX-1, AX-2, AX-DUO, AX-4, AX-5)
with full pricing transparency, Trinity-branded PDF proposals, email delivery,
and shareable save links.

**Design philosophy:** Same charcoal + gold theme as the Trinity ROI calculator.
Configurator mirrors the Haas Build-and-Price flow but with the quality bar of
a modern SaaS product.

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Styling:** Tailwind CSS v4 with Trinity theme tokens
- **Database + Auth:** Supabase
- **PDF:** `@react-pdf/renderer` (Trinity-branded proposal)
- **Email:** Resend
- **Hosting:** Vercel

## Local Dev

```bash
npm install
cp .env.example .env.local   # fill in Supabase + Resend keys (optional for basic flow)
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

The app works without any environment variables — you just lose quote persistence,
rep login, and email delivery. PDF download works locally without any creds.

## Routes

| Path | Purpose |
|------|---------|
| `/` | Landing page |
| `/build` | Step 1 — Choose series |
| `/build/[series]` | Step 2 — Select model |
| `/build/[series]/[model]` | Steps 3 + 4 — CNC select + configure |
| `/build/[series]/[model]/review` | Step 5 — Review quote, download/email/share |
| `/quote/[token]` | Public shared quote view |
| `/login` | Rep sign-in |
| `/dashboard` | Rep dashboard (authenticated) |
| `/api/pdf` | PDF generation endpoint |
| `/api/email` | Email quote endpoint |
| `/api/quote` | Save/load quote endpoint |

## Database

Run `lib/supabase/schema.sql` against your Supabase project to create the tables
and RLS policies. Tables:

- `machines` — 13 machines
- `options` — ~50 configurable options
- `compatible_cncs` — per-series CNC compatibility
- `quotes` — saved quotes
- `reps` — rep accounts (linked to auth.users)

Data is currently served from hardcoded TypeScript files under `lib/data/`.
Populating Supabase with the same data lets admins edit pricing without
redeploying.

## ⚠ Pre-launch blocker — AX add-on pricing

AX series add-on prices (extra pallets, work holding packages, rotary upgrades,
2nd machine integration, DUO add-ons) are currently **placeholder estimates**
flagged with `priceIsPlaceholder: true` in `lib/data/options.ts`. These must be
populated from Trinity before going public. Each placeholder price is shown to
the user with an `EST.` badge.

## Deploying to Vercel

```bash
npm run build   # sanity-check build
```

1. Push the repo to GitHub.
2. Import into Vercel. Framework: Next.js. No custom build settings needed.
3. Add env vars from `.env.example` in Vercel project settings.
4. Point DNS (e.g. `quote.trinityautomation.com`) at Vercel.
5. In Supabase: add the Vercel preview + production URLs to Auth → URL
   Configuration → Redirect URLs.
