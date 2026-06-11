# frank. — Directory MVP Context

## What this is

frank. is a public-facing nursing home directory for the U.S. senior care market. This repo is the directory — a search and facility detail tool powered by the Frank Trust Index (FTI), a proprietary scoring system rating Medicare/Medicaid-certified nursing facilities using publicly available CMS data.

Phase 2 scope: California facilities only (~1,161 facilities) as a quality gate before national rollout.

The marketing site (whatsfrank.com) is a separate repo. This directory assumes the user already knows what frank. is.

---

## Brand principle

**"frank, be straightforward."** Honesty and transparency are the product. This principle governs every data display decision — no inflated counts, no misleading numbers, no dark patterns.

---

## Domain glossary

- **CCN** — CMS Certification Number. The canonical, stable identifier for a Medicare/Medicaid-certified nursing facility. Used as the facility page slug (`/facility/[ccn]`).
- **FTI** — Frank Trust Index. A composite 0–100 score computed from 6 weighted factors. The primary sort key for all search results.
- **FTI Band** — Score range label. Credentialed bands (Bronze and above) carry a public badge: Platinum (85–100), Gold (70–84), Silver (55–69), Bronze (45–54, provisional — pending Board confirmation). Anything below 45 = **Needs Attention** — not Frank credentialed, no badge.
- **Frank credentialed** — A facility that has achieved Bronze or above. The directory shows all facilities, but only credentialed ones carry a band badge.
- **Enforcement flag** — A boolean that, when true, sets the facility's FTI to 0 and band to Needs Attention. Triggered by active CMS payment suspension or OIG LEIE exclusion.
- **F1–F6** — The six FTI factors: Tenure (F1), Regulatory Standing (F2, CRITICAL), Quality Measure Proxy (F3, provisional), Financial Transparency Proxy (F4, provisional), Staffing (F5), Special Flags (F6).
- **Provisional** — F3 and F4 scores are baselines until credentialing data is collected. The `f3_provisional` and `f4_provisional` flags track this.
- **Discharge planner** — A hospital professional who recommends nursing facilities to patients. A key secondary audience alongside families.
- **Founding member** — A facility operator who locks in early access at $199/mo. 50 slots available. The CTA for this appears subtly on the homepage and facility pages.
- **Claim** — A facility operator asserting ownership of their facility profile. Submitted via a modal on the facility page; reviewed manually by Ron.
- **Ron** — The client. Receives email notifications via Resend for claim submissions and founding member interest.

---

## Architecture decisions

### Routing
- **Google-style two-page search**: `app/page.tsx` is a minimal search entry point (logo, tagline, ZIP input, radius selector). `app/search/page.tsx` is the results page.
- Results are server-rendered at a shareable URL: `/search?zip=90210&radius=5`.
- `/claim` is not a standalone page — the claim form lives as a modal/drawer on the facility page. A dedicated `/claim` page is deferred (see future work).

### URLs
- Facility pages use `/facility/[ccn]` — CCN as the slug. Stable, unambiguous, requires no deduplication. Friendly slug redirects are deferred (see future work).

### Search & results
- Sort: **FTI score descending, always.** Distance is a tiebreaker only. Proximity never overrides score — that is the product's value proposition.
- Band filter (Platinum / Gold / Silver / Needs Attention) is **client-side** on the 50 returned results. Sufficient for the California launch; deferred to server-side for national rollout.
- Radius options: 1, 5, 20 miles.

### ZIP code resolution
- User enters a ZIP code → resolved to lat/lng via a **bundled CA JSON file** (server-side, in the API route). No external API, no Supabase table. ~1,700 CA ZIP codes, trivially small.
- PostGIS handles the radius query once a lat/lng pair is available.

### View counter
- Every facility page visit logs one row to `facility_views`.
- **Deduplication: one entry per IP per CCN per calendar day.** Raw page loads are not counted. The "X families viewed this profile this month" display must be honest.

### Homepage content
- Minimal: logo, tagline, ZIP input, radius selector, search button.
- Founding member CTA: a single subtle line at the bottom of the homepage. Also appears on facility pages (small, non-intrusive).

### Email notifications
- Resend is already configured on the landing page (whatsfrank.com). Use the same account/key.
- Claim submissions and founding member interest both trigger a notification to Ron at `hello@whatsfrank.com`.

---

## Stack

- **Framework:** Next.js 14 (App Router)
- **Hosting:** Vercel
- **Database:** Supabase (PostgreSQL + PostGIS)
- **Styling:** Tailwind CSS + shadcn/ui
- **Language:** TypeScript throughout
- **Email:** Resend
- **Fonts:** DM Sans (body), Nunito Sans (headings)

---

## Launch-critical pages

1. `app/page.tsx` — search entry
2. `app/search/page.tsx` — results
3. `app/facility/[ccn]/page.tsx` — facility detail
4. `app/how-we-score/page.tsx` — FTI methodology explainer (static)
5. All API routes under `app/api/`

---

## Data

- **Source:** CMS publicly available data. All FTI scores derived from this. Legal disclaimer required on all facility pages.
- **Import:** `reference_files/frank_FTI_CA_facilities.csv` (~1,161 CA facilities, pre-scored). Imported via `supabase/seed/import_csv.ts`.
- **Monthly refresh:** Download new CSV from CMS → upsert into `facilities` → run `recalculate_all_fti()`.
- **Design:** Figma/designer collaboration pending. Current UI uses standard shadcn/ui components with DM Sans + Nunito Sans. HTML references in `reference_files/` are for content/data reference only — the design will be redone.

---

## Pending — needs Ron's input

- **FTI algorithm calibration:** 833/1162 facilities diverge significantly from Ron's pre-scored CSV. Ron needs to share the real scoring formula, clarify what triggers the enforcement flag (active-only vs. historical), and explain 162 facilities missing from the CMS data. See `reference_files/fti_alignment_for_ron.md` and `reference_files/fti_comparison_report.txt`.
- **Bronze band threshold:** Currently set to 45–54 (provisional). Pending confirmation from Ron and the Board. To update: change the CASE thresholds in `supabase/functions.sql` → `calculate_fti()` and run `recalculate_all_fti()` in the Supabase SQL editor.
- **Legal disclaimer copy:** Footer and facility pages use placeholder text. Ron's attorney needs to provide the final approved copy before go-live.
- **Care Navigator URL:** `components/facility/CareNavigatorCTA.tsx` currently links to `https://whatsfrank.com`. Update to the specific purchase page URL when Ron provides it.

---

## Future work (deferred, not forgotten)

- Canonical slug redirect for facility URLs (e.g. `/facility/sunrise-senior-living-los-angeles`) — facility URLs currently use CCN (e.g. `/facility/055289`); add slug redirect if client requests friendlier URLs
- Dedicated `/claim` standalone page as alternative to the current modal on the facility page
- Server-side band filter for national rollout when result sets outgrow client-side filtering (currently filters the 50 returned results client-side — fine for California)
- National rollout (all 14,703 facilities) — same import script, just remove the CA filter
- **Inspection narrative layer (Phase 3)** — ingest CMS Form 2567 PDFs per facility, run LLM summarization (deficiencies in plain English, structured flags for abuse/neglect/falls/staffing), surface on facility page alongside FTI score. Schema table `facility_inspections` already exists as a placeholder. Ron flagged this as high-priority differentiation — no competitor currently does this. Bill as Phase 3.
- **AI-generated facility narrative content (Phase 3)** — Ron's HTML reference (`reference_files/frank_facility_page.html`) shows four blocks that require per-facility AI generation: (1) "frank.'s take" — a plain-language narrative of what the data means for families; (2) Red flags — specific bullet points citing exact deficiency codes and dates; (3) Green flags — "what's working" positives; (4) Tour questions — tailored questions to ask at each facility. These are currently hand-crafted in the demo HTML. At scale they require the Form 2567 ingestion pipeline (Phase 3). Do not build these in Phase 2. Bill as Phase 3.
- **Side-by-side facility comparison page (Phase 3+)** — Ron's HTML reference (`reference_files/frank_fti_sacramento_comparison.html`) shows a comparison grid of 5 facilities with click-to-expand detail cards. Requires a `/compare` route, URL state for selected CCNs, and the AI narrative content above. Bill as Phase 3+.
- All Phase 3+ features listed in `frank_phase2_scope.md`
