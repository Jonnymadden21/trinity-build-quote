# Trinity Build-a-Quote — Design Spec

**Date:** 2026-04-15
**Status:** Draft — awaiting user approval
**Project path:** `/Users/jmadden/claude code selway/trinity-build-quote/`

## Purpose

A web-based configurator that lets both Trinity reps and end customers build a quote for any Trinity automation machine (13 models across 6 series). Full pricing transparency, branded PDF proposal output, email delivery, and shareable save links. Uses the same charcoal + gold theme as the Trinity ROI calculator so it reads as part of the same product family.

## Audience

- **End customers (public):** Self-serve configuration and pricing. Can download a PDF, email it to themselves, or share a link.
- **Reps (authenticated):** Same configurator plus discount controls, customer info entry, auto-generated quote numbers, and a dashboard of saved quotes.

## Success criteria

- A customer can go from landing page to a downloaded PDF proposal in under 5 minutes with no help.
- A rep can build, discount, and email a formal proposal in under 3 minutes.
- The generated PDF visually matches Trinity's existing proposal template.
- All pricing is transparent (no "call for pricing" except for truly custom items like Application Support).

## Tech stack

| Concern | Choice |
|---------|--------|
| Framework | Next.js 16 (App Router) |
| Styling | Tailwind CSS + Trinity theme vars |
| Database | Supabase (Postgres) |
| Auth | Supabase Auth (rep login) |
| PDF generation | `@react-pdf/renderer` |
| Email | Resend |
| Storage | Supabase Storage (for generated PDFs) |
| Hosting | Vercel |

This is the same stack as the Selway Market Data platform, so there's zero learning curve.

## Machine lineup

13 machines across 6 series:

| Series | Models | Type |
|--------|--------|------|
| Ai | Ai-1 | AI Machine Tending (small VMCs) |
| AX-1 | AX1-12, AX1-18 | Pallet System (small VMCs) |
| AX-2 | AX2-16, AX2-24 | Pallet System (small/med VMCs) |
| AX-DUO | AX2-16 Duo, AX2-24 Duo | Dual-Machine Pallet System |
| AX-4 | AX4-12, AX4-12 HD | Large Pallet System (front load) |
| AX-5 | AX5-20, AX5-20 HD | Large Pallet System (side load) |

Specs (pallet count, max part size, weight, footprint) come from the 2025 Trinity AX Product Line brochure.

## User flow (5 steps)

1. **Choose Series** — Visual cards for each series (Ai, AX-1, AX-2, AX-DUO, AX-4, AX-5). Click to proceed.
2. **Select Model** — Side-by-side spec comparison within the series. Pallet count, max part size, weight, footprint.
3. **Your CNC Machine** — Filterable dropdown grouped by manufacturer (Haas, Brother, Doosan, Matsuura, Kitamura, YCM, Hwacheon, Fanuc, Mitsui Seiki, Methods). Only shows machines compatible with the selected Trinity model.
4. **Configure Options** — Accordion sections with checkboxes/quantity selectors. Running price total in sticky right sidebar.
5. **Review & Quote** — Full itemized summary. Action buttons: Download PDF / Email Quote / Save & Share / (rep-only) Generate Formal Proposal.

The Ai-1 follows the same flow but Step 4 shows Ai-specific options (gripper kits, vise jaws, grid plates) instead of pallet-related options.

## Option categories

### AX Series (AX-1, AX-2, AX-DUO, AX-4, AX-5)

**BASE SYSTEM** (included, non-editable):
- 6-Axis Industrial Robot
- Robot Gripper (model-specific)
- Integrated Pallet Storage
- 15" Touch Screen HMI
- AX Pallet Management Software
- Fully Integrated Enclosure
- Dual Check Safety Software
- Active Drying Station
- Rotary Load Station
- Handheld Vacuum
- Crating & Shipment Prep

**INTEGRATION PACKAGE** (included, auto-selected by CNC choice):
- Zero-Point Interface (single or triple Vero-S)
- Rotary Union Trunnion Assembly
- CNC Side/Front Auto-Door
- AC Retrofit Kit
- Certified Pallets (quantity matches pallet locations)

**ADD-ON OPTIONS** (customer-selectable):
- Extra Certified Pallets
- Rotary Load Station upgrade
- 2nd Machine Integration (DUO only)
- Additional Drying Stations

**WORK HOLDING** (customer-selectable):
- Dovetail Fixturing
- Self Centering Vice w/ Soft Jaw
- Tombstone Fixtures
- Dual Vice Setup
- 3D Modular Work Holding
- Custom Fixturing

**INSTALLATION** (required, $6,995):
- On-site Trinity technician
- Machine integration
- Hands-on operator training

**SERVICES & SOFTWARE**:
- Application Support (call for pricing — truly custom)
- Extended Warranty packages
- Annual PM Service

### Ai-1 Series

**BASE SYSTEM** (included, ~$120,000):
- 6-Axis Industrial Robot, Schunk Gripper, Integrated Base
- Tablet Operator Interface, Safety Fencing
- Base Quick Change Work Holding, 1 Part Grid Plate
- First Year Ai Software (Advanced)

**ADD-ON HARDWARE** (all confirmed prices):
- Quick Change Vise Jaw Kit — $1,900
- Air Vise Soft Jaws (Aluminum) — $475
- Air Vise Soft Jaws (Steel) — $1,050
- Quick Change Gripper Finger Kit — $1,450
- Robot Gripper Finger Kit — $250
- Centering Sleeve Kit — $25
- Additional Part Grid Plates — $395

**SOFTWARE & SERVICES**:
- Standard Subscription — $4,995/year
- Advanced (Perception) — $12,000/year
- Installation — $6,995
- Application Support — Call for pricing

## Pricing data

### Confirmed base prices (from Trinity ROI calculator)

| Model | Base Price |
|-------|-----------|
| AI-1 | $120,000 |
| AX1-12, AX1-18 | $136,000 |
| AX2-16, AX2-24 | $180,000 |
| AX2-16 Duo, AX2-24 Duo | $210,000 |
| AX4-12 | $230,000 |
| AX4-12 HD | $250,000 |
| AX5-20 | $225,000 |
| AX5-20 HD | $250,000 |

### Confirmed add-on prices (from AI-1 proposal)

All Ai-1 hardware and software prices above are confirmed from the E2E-030926A-AI1 proposal.

### ⚠ PRE-LAUNCH BLOCKER — AX series add-on pricing

The following AX add-on prices are **NOT** available in any source material and must be populated from Trinity before launch:

- Extra Certified Pallets (per pallet, A3 standard and A3 HD)
- Rotary Load Station upgrade
- 2nd Machine Integration (DUO)
- Additional Drying Stations
- All work holding packages (Dovetail, Tombstone, Dual Vice, 3D Modular, Self Centering Vice, Custom Fixturing)
- Extended Warranty packages
- Annual PM Service

**Scaffolding approach:** Each of these will appear in the database with `price = NULL` and display as "Contact rep for pricing" until real prices are added. Admin panel will flag these clearly so they can't be missed before launch.

## Architecture

### Route structure

```
/                                    Landing — hero + series cards
/build                              Series Select (Step 1)
/build/[series]                     Model Select (Step 2)
/build/[series]/[model]             CNC + Configure (Steps 3-4)
/build/[series]/[model]/review      Review & Quote (Step 5)

/quote/[id]                         Shared Quote — public, read-only
/login                              Rep Login
/dashboard                          Rep Dashboard — saved quotes
/admin                              Admin panel — edit machines/options/prices

/api/pdf                            Generate PDF
/api/email                          Send Email
/api/quote                          Save/Load Quote
```

### Database schema (Supabase)

**machines**
- `id` uuid PK
- `series` text (ai, ax1, ax2, ax-duo, ax4, ax5)
- `model` text (e.g. ax2-16)
- `name` text
- `description` text
- `base_price` numeric
- `pallet_count` int
- `max_part_diameter` text
- `max_part_height` text
- `max_weight` text
- `footprint` jsonb `{width, depth, height}`
- `image_url` text
- `active` bool

**options**
- `id` uuid PK
- `machine_id` uuid FK
- `category` text (base, integration, add-on, work-holding, installation, services)
- `name` text
- `description` text
- `price` numeric NULLABLE (null = "contact rep for pricing")
- `price_is_placeholder` bool (flag for pre-launch)
- `is_included` bool
- `is_required` bool
- `max_qty` int
- `part_number` text
- `sort_order` int

**compatible_cncs**
- `id` uuid PK
- `machine_id` uuid FK
- `manufacturer` text
- `model` text
- `entry_direction` text (side, front)
- `notes` text

**quotes**
- `id` uuid PK
- `quote_number` text unique (e.g. SEL-041526A-AX216)
- `machine_id` uuid FK
- `cnc_machine` text
- `selected_options` jsonb
- `subtotal` numeric
- `discount_pct` numeric
- `total` numeric
- `customer_name` text
- `customer_email` text
- `customer_company` text
- `customer_phone` text
- `rep_id` uuid FK nullable
- `pdf_url` text
- `share_token` text unique
- `status` text (draft, sent, accepted)
- `created_at` timestamptz

**reps**
- `id` uuid PK (= auth.users.id)
- `name` text
- `email` text
- `phone` text
- `territory` text

### Row-Level Security (RLS)

- `machines`, `options`, `compatible_cncs` — public read, admin-only write
- `quotes` — public read by `share_token` only; rep reads own quotes by `rep_id`; admin reads all
- `reps` — each rep reads own row; admin reads all

### Key data flows

**PDF generation:** User clicks "Download PDF" → Server Action calls `@react-pdf/renderer` → Generates branded proposal matching existing Trinity format (logo, header, itemized table, terms, signature block) → Uploads to Supabase Storage → Returns download URL.

**Email:** User enters email → Server Action generates PDF → Sends via Resend with branded template → Attaches PDF + share link → CC's rep if in rep mode.

**Save & Share:** Config saved to `quotes` table with unique `share_token` → Generates URL like `/quote/abc123` → Anyone with link sees read-only config summary → "Duplicate & Edit" button creates a new editable quote.

**Rep Dashboard:** Authenticated reps see all their saved quotes → Filter by customer, date, machine → Clone/edit existing quotes → Track status → Quick-create new quote.

## Theme & visual design

Exact match to Trinity ROI calculator:

| Token | Value | Usage |
|-------|-------|-------|
| `--bg` | `#2D2D2D` | Page background |
| `--card-bg` | `#3A3A3A` | Card background |
| `--card-border` | `#4A4A4A` | Card borders |
| `--gold` | `#D4A843` | Primary accent, CTAs |
| `--gold-light` | `#E8C66A` | Hover states |
| `--gold-dark` | `#C49A3A` | Active states |
| `--text` | `#E8E8E8` | Body text |
| `--text-bright` | `#FFFFFF` | Headings |
| `--text-dim` | `#AAAAAA` | Secondary text |
| `--text-muted` | `#888888` | Tertiary text |
| `--radius` | `12px` | Standard border radius |
| `--radius-sm` | `8px` | Small border radius |

**Fonts:** Outfit (headings/UI, Google Fonts), DM Mono (numbers/prices)
**Background:** 60px × 60px gold grid pattern at 4% opacity, fixed position
**Buttons:** Gold primary with dark text; grey secondary with gold hover
**PDF:** Matches existing Trinity proposal template — logo, gold border, black body text, signature block

## Rep vs customer mode

| Feature | Customer | Rep |
|---------|----------|-----|
| Browse machines | ✓ | ✓ |
| See base prices | ✓ | ✓ |
| Configure options | ✓ | ✓ |
| See running total | ✓ | ✓ |
| Download PDF | ✓ | ✓ |
| Email quote | ✓ | ✓ |
| Save & share link | ✓ | ✓ |
| Apply discount | ✗ | ✓ |
| Enter customer info | self-only | full |
| Auto-generate formal quote number | ✗ | ✓ (SEL-{date}-{model}) |
| Rep dashboard | ✗ | ✓ |

Both modes use the same PDF template (Trinity-branded, matching existing proposal format). The difference: rep-generated PDFs include a formal quote number (e.g. `SEL-041526A-AX216`), the assigned rep's contact info in the "Prepared By" block, and applied discounts; customer-generated PDFs show an anonymous reference ID and a generic "Contact Trinity" footer.

Customer mode submits as a "Request a Quote" which creates a lead — the configured quote is saved and the assigned rep is notified. Rep can then pick it up, adjust pricing/discount, and email the formal version to the customer.

## Out of scope (for v1)

- Payment processing / financing integration
- CRM integration (HubSpot, Salesforce)
- Multi-machine quote bundles (quote a whole cell with multiple systems)
- Comparison tool (side-by-side of different Trinity configs)
- Analytics dashboard for which machines/options are most configured
- Multi-language support
- Customer accounts (only reps authenticate; customers are anonymous)

These may land in v2 depending on usage.

## Open questions / risks

1. **AX add-on pricing** — blocker before public launch. Need Trinity price sheet.
2. **Trinity proposal PDF format** — need to confirm the exact template (logo placement, terms language, signature block layout) matches what Trinity uses today. Reference: existing .docx proposals in `/Users/jmadden/Desktop/`.
3. **Rep auth provisioning** — how are rep accounts created? Admin invites only, or self-signup with allowlisted domain?
4. **Domain & deployment** — where does this live? `quote.trinityautomation.com`? Standalone domain? Subpath on trinityautomation.com?
5. **Lead routing** — when a customer requests a quote, which rep gets notified? Territory-based routing from the `reps.territory` field, or all reps notified?

## Implementation phases

Suggested build order:

1. **Phase 1 — Scaffolding & data model:** Next.js project, Supabase setup, schema + seed data for all 13 machines with confirmed prices. Placeholder pricing clearly flagged.
2. **Phase 2 — Configurator flow:** Steps 1–4 as static components with real data. No auth, no PDF yet. Just click-through.
3. **Phase 3 — Quote output:** PDF generation matching Trinity proposal template, email via Resend, save & share.
4. **Phase 4 — Rep mode:** Supabase Auth, discount field, rep dashboard, quote numbering, formal proposal generation.
5. **Phase 5 — Admin panel:** Edit machines/options/prices (critical for populating AX add-on prices before launch).
6. **Phase 6 — Polish & launch:** Styling tuning, mobile responsive QA, prod deployment, DNS.
