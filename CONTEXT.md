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

- **CCN** — CMS Certification Number. The canonical, stable identifier for a Medicare/Medicaid-certified nursing facility. Used as the facility page slug (`/facility/[ccn]`). CCNs must be zero-padded to 6 digits when constructing external CMS URLs (`ccn.padStart(6, "0")`).
- **FTI** — Frank Trust Index. A composite 0–100 score computed from 6 weighted factors. The primary sort key for all search results.
- **FTI Band** — Score range label. Official (Board-confirmed) thresholds: **Platinum** (90–100), **Gold** (75–89), **Silver** (55–74), **Needs Attention** (<55). No Bronze tier. Stored in `fti_band` column.
- **beta_fti_band** — Temporary display band using a lowered Platinum threshold (81+) so Ron has Platinum facilities to show during beta. Stored separately in `beta_fti_band` column. All UI reads `beta_fti_band`; `fti_band` stays clean for when the formula is finalized. Remove `beta_fti_band` and revert to `fti_band` once HCRIS data is imported and the Board confirms final thresholds.
- **Frank credentialed** — A facility scoring Silver or above. The directory shows all facilities, but Platinum facilities get the full scorecard view (`PlatinumScorecardView`). All others use the standard facility layout.
- **Enforcement flag** — A boolean that, when true, sets all FTI factors to 0 and band to Needs Attention. Triggered by **CMS Special Focus Facility (SFF) designation only**. Historical payment denials do not trigger the flag — they are shown as informational context on the facility page.
- **SFF** — Special Focus Facility. A CMS designation for facilities with a pattern of serious deficiencies. Auto-decline trigger for the FTI.
- **F1–F6** — The six FTI factors: Tenure (F1, max 20), Regulatory Standing (F2, max 25, CRITICAL), Human-Verified References (F3, max 20, provisional), Financial Transparency (F4, max 15, provisional), Engagement Recency (F5, max 10), Requalification History (F6, max 10).
- **Provisional** — F3 and F4 scores are baselines until credentialing data is collected. F4 is hardcoded at 7/15 pending HCRIS cost report import. The `f3_provisional` and `f4_provisional` flags track this.
- **HCRIS** — CMS cost report data required for F4 (Direct Care Ratio). Not yet imported. Once imported, top Gold facilities are expected to move into Platinum.
- **Discharge planner** — A hospital professional who recommends nursing facilities to patients. A key secondary audience alongside families.
- **Founding member** — A facility operator who locks in early access at $199/mo. 50 slots available. The CTA for this appears subtly on the homepage and facility pages.
- **Claim** — A facility operator asserting ownership of their facility profile. Submitted via a modal on the facility page; reviewed manually by Ron.
- **Ron** — The client. Receives email notifications via Resend for claim submissions, founding member interest, and monthly FTI recalculation reports.

---

## Architecture decisions

### Routing
- **Google-style two-page search**: `app/page.tsx` is a minimal search entry point (logo, tagline, ZIP input, radius selector). `app/search/page.tsx` is the results page.
- Results are server-rendered at a shareable URL: `/search?zip=90210&radius=5`.
- `/claim` is not a standalone page — the claim form lives as a modal/drawer on the facility page.
- Platinum facilities (`beta_fti_band === 'Platinum'`) render `PlatinumScorecardView` at `/facility/[ccn]`. All other bands render the standard layout. Same URL, conditional render.

### URLs
- Facility pages use `/facility/[ccn]` — CCN as the slug. Stable, unambiguous, requires no deduplication.

### Search & results
- Sort: **FTI score descending, always.** Distance is a tiebreaker only.
- Band filter is **server-side** via `search_facilities()` and `count_facilities_by_band()` Supabase functions. Filter tabs show accurate counts from the full dataset (no 50-result cap). Tabs are hidden if a band has zero facilities in the radius.
- Radius options: 1, 5, 10, 15, 20, 25 miles.

### ZIP code resolution
- User enters a ZIP code → resolved to lat/lng via a **bundled CA JSON file** (server-side, in the API route). No external API, no Supabase table.
- PostGIS handles the radius query once a lat/lng pair is available.

### View counter
- Every facility page visit logs one row to `facility_views`.
- **Deduplication: one entry per IP per CCN per calendar day.** Raw page loads are not counted.

### FTI recalculation
- `recalculate_all_fti()` snapshots current scores to `facility_fti_history` before recalculating.
- Triggered via `GET /api/recalculate?secret=RECALCULATE_SECRET`. Sends a change summary email to Ron via Resend.
- Run after every CMS data import or formula change.

### Email notifications
- Resend is configured. Claim submissions, founding member interest, and monthly recalculation reports all notify `hello@whatsfrank.com`.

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
3. `app/facility/[ccn]/page.tsx` — facility detail (Platinum → `PlatinumScorecardView`, others → standard)
4. `app/how-we-score/page.tsx` — FTI methodology explainer (static)
5. `app/disclaimer/page.tsx` — full legal disclaimer (linked from footer)
6. All API routes under `app/api/`

---

## Data

- **Source:** CMS publicly available data. All FTI scores derived from this.
- **Import:** `reference_files/frank_FTI_CA_facilities.csv` (~1,161 CA facilities). Imported via `supabase/seed/import_csv.ts`.
- **Monthly refresh:** Download new CSV from CMS → upsert into `facilities` → run `recalculate_all_fti()`.

---

## Pending — needs Ron's input before go-live

- **HCRIS data for F4:** Financial Transparency is hardcoded at 7/15 (provisional). Importing HCRIS cost reports will unlock real Platinum facilities (current max score is 82). Once imported, recalculate and recheck band distribution. See `supabase/functions.sql` → `calculate_fti()`.
- **Beta Platinum threshold rollback:** `beta_fti_band` uses 81+ for display. Once HCRIS is imported and the Board confirms the formula, remove `beta_fti_band` from the DB, schema, search functions, and all frontend components — revert to reading `fti_band` everywhere.
- **F3 human verification flow:** Ron has staff ready to conduct reference interviews. No UI built yet for submitting those results into the system. TBD.
- **Exclusion rate:** Whether facilities below a certain score should be hidden from the directory entirely. TBD with Board.
- **Legal entity formation:** Disclaimer and trademark language reference "frank." as a legal entity. LLC/corp formation needed before go-live.
- **Data Dispute intake form:** Disclaimer references a formal dispute process. Currently pointing to `hello@whatsfrank.com`. A real intake form is a precondition for launch per the disclaimer document.

---

## Future work (deferred, not forgotten)

- **National rollout** — Remove the California filter, process all ~14,700 certified facilities. Pre-requisite: FTI formula finalized, HCRIS data imported.
- **Frank's Take / AI assessment (Phase 3)** — Placeholder section exists on the Platinum scorecard. Requires per-facility AI generation trained on Frank's voice. Depends on CMS Form 2567 ingestion pipeline.
- **Inspection narrative layer (Phase 3)** — Ingest CMS Form 2567 PDFs, run LLM summarization, surface deficiencies in plain English on the facility page. Schema table `facility_inspections` already exists as a placeholder.
- **Facility portal (Phase 3)** — Operator-facing authenticated view with full consultant-grade scorecard, improvement action plan, role-based views.
- **Side-by-side comparison page (Phase 3+)** — `/compare` route, up to 5 facilities, depends on AI narrative content.
- **Canonical slug redirect** — Friendly URLs like `/facility/sunrise-senior-living-los-angeles` in addition to CCN slugs.
- **Dedicated `/claim` page** — Alternative to the current modal.

---

## QA / Testing reference

### ZIP codes for search testing

| ZIP | City | What to test |
|-----|------|-------------|
| **90230** | Culver City | Platinum facility (Marycrest Manor, 82 pts) — verify scorecard view renders |
| **94109** | San Francisco | Platinum facility (SF Towers, 82 pts) — urban dense area |
| **91945** | Lemon Grove | Platinum facility (Bella Vista Health Center) — San Diego area |
| **92503** | Riverside | Platinum facility (Alta Vista Healthcare) — IE area |
| **95822** | Sacramento | Platinum facility (Cedarwood Post Acute) — NorCal |
| **91361** | Westlake Village | No Platinum at 5 miles — verify Platinum tab is hidden; use 25 miles to stress-test tab counts |
| **90210** | Beverly Hills | No Platinum at 5 miles — verify tab visibility logic |
| **93703** | Fresno | Platinum facility (Community Subacute) — Central Valley |

### CCNs for facility page testing

| CCN | Facility | What to test |
|-----|---------|-------------|
| **55045** | — | Penalty/enforcement flags, CMS Care Compare link (zero-padded → `055045`) |
| Any SFF facility | — | Enforcement flag renders, score = 0, Needs Attention band |
| Any 82-pt facility | — | Platinum scorecard view, factor bars, credentialing explainer |

### Scenarios to cover
- ZIP search at 5 miles with no Platinum → Platinum tab hidden
- ZIP search at 25 miles → all band tabs visible with accurate counts
- Band filter: click Gold → header count matches tab count
- Facility with `payment_denials > 0` but no SFF → shows in "Additional Context" box, not red flags
- Facility with SFF → enforcement flag red, score 0, Needs Attention
- Platinum facility page → `PlatinumScorecardView` renders (not standard layout)
- Non-Platinum facility page → standard layout renders
- CMS Care Compare link → opens correct facility (6-digit CCN)
