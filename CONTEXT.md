# frank. — Directory MVP Context

## What this is

frank. is a public-facing nursing home directory for the U.S. senior care market. This repo is the directory — a search and facility detail tool powered by the Frank Trust Index (FTI), a proprietary scoring system rating Medicare/Medicaid-certified nursing facilities using publicly available CMS data.

Phase 2 scope: California facilities only (~1,161 facilities). The signed proposal included all 24,703 U.S. facilities, but Ron and Vinicius mutually agreed to CA-only for beta — faster iteration, lower processing overhead. National rollout is Phase 3.

The marketing site (whatsfrank.com) is a separate repo. This directory assumes the user already knows what frank. is.

---

## Brand principle

**"frank, be straightforward."** Honesty and transparency are the product. This principle governs every data display decision — no inflated counts, no misleading numbers, no dark patterns.

---

## Domain glossary

- **CCN** — CMS Certification Number. The canonical, stable identifier for a Medicare/Medicaid-certified nursing facility. Used as the facility page slug (`/facility/[ccn]`). CCNs must be zero-padded to 6 digits when constructing external CMS URLs (`ccn.padStart(6, "0")`).
- **FTI** — Frank Trust Index. A composite 0–100 score computed from 6 weighted factors. The primary sort key for all search results.
- **FTI Band** — Score range label. Target thresholds (not yet Board-confirmed): **Platinum** (90–100), **Gold** (75–89), **Silver** (55–74), **Needs Attention** (<55). No Bronze tier. Stored in `fti_band` column. Final thresholds depend on HCRIS import and full formula review.
- **beta_fti_band** — Temporary display band using a lowered Platinum threshold (81+) so Ron has Platinum facilities to show during beta. Stored separately in `beta_fti_band` column. All UI reads `beta_fti_band`; `fti_band` stays clean for when the formula is finalized. Remove `beta_fti_band` and revert to `fti_band` once HCRIS data is imported and the Board confirms final thresholds.
- **Credentialed** — A facility that has completed frank.'s human verification process: a structured reference interview, direct reference calls, and financial transparency review. Available to any band — score is not a prerequisite. No facility has been credentialed yet; the intake UI doesn't exist yet, but Ron has a team ready to conduct the interviews. Credentialed facilities will eventually receive the full scorecard view.
- **Frank's Take** — A plain-English narrative review of a facility written in frank.'s voice, synthesizing Key Findings and FTI factor data into a family-readable summary. Renamed from "Frank's Assessment" (2026-07-08) — same concept, friendlier public term, matches the term used in Ron's own sample scorecards. Phased: written manually for the current version (no AI, no ongoing cost); a Phase 3 upgrade automates generation via the Claude API with a structured prompt, refreshed monthly alongside FTI recalculation — that automation is a separate billable item, not included in the current version. Ron reviews the first automated batch to calibrate voice before it ships. Placeholder exists on the Platinum scorecard.
- **Key Findings** — A short, rule-based (non-AI) bullet list of notable data points about a facility (e.g. staffing vs. benchmark, penalty/fines flags, ownership stability, chain affiliation pattern), each assembled from threshold logic against existing CMS data fields — not from Consumer Reputation data or CMS Form 2567 deficiency detail, neither of which is available yet. Feeds into Frank's Take alongside the FTI factor data. Combined with Frank's Take to form the facility page's summary/TLDR section.
- **Platinum scorecard view** — A premium scorecard layout currently shown to Platinum-band facilities during beta as a pitch tool, so Ron can demonstrate frank.'s value to operators. Not the same as the future credentialed view — these facilities have not been verified. Will eventually be the layout earned by completing credentialing, regardless of band.
- **Enforcement flag** — A boolean that, when true, sets all FTI factors to 0 and band to Needs Attention. Triggered by **CMS Special Focus Facility (SFF) designation only**. Historical payment denials do not trigger the flag — they are shown as informational context on the facility page.
- **SFF** — Special Focus Facility. A CMS designation for facilities with a pattern of serious deficiencies. Auto-decline trigger for the FTI.
- **F1–F6** — The six FTI factors: Tenure (F1, max 20), Regulatory Standing (F2, max 25, CRITICAL), Care Quality (F3, max 20, provisional — currently CMS quality measure star rating; upgrades to direct reference interviews once frank. credentialing is built), Financial Transparency (F4, max 15, provisional — hardcoded at 7/15 until HCRIS imported), CMS Filing Recency (F5, max 10), Requalification History (F6, max 10, provisional — 10/10 for all facilities at baseline; adjusts after first credentialing cycle). Human-readable descriptions live in `FTI_FACTOR_DESCRIPTIONS` (`lib/fti.ts`) — the single source shared by `/how-we-score`, the Platinum scorecard, and the standard facility page factor explainer. Previously duplicated per-page, which let `/how-we-score` drift out of sync with the actual SQL formula (fixed 2026-07-08).
- **Provisional** — A factor marked provisional is scored from a baseline estimate, not final data. F3 (Care Quality) is provisional because the human verification workflow doesn't exist yet — it uses CMS star rating as a proxy until reference interviews are built. F4 (Financial Transparency) is provisional because HCRIS cost report data hasn't been imported yet — it's hardcoded at 7/15 for all facilities. The `f3_provisional` and `f4_provisional` flags in the DB track this separately, since they unblock at different times.
- **HCRIS** — CMS cost report data required for F4 (Direct Care Ratio). Not yet imported. Once imported, top Gold facilities are expected to move into Platinum.
- **Discharge planner** — A hospital professional who recommends nursing facilities to patients. A key secondary audience alongside families. A dedicated Pro view (export, comparison tables, monthly data alerts at $79/mo) is planned but firmly Phase 3+. No discharge-planner-specific features exist in the directory today.
- **Claim** — A facility operator asserting ownership of their facility profile. Free. Submitted via a modal on the facility page; reviewed manually by Ron. Primary lead generation mechanism — a claimed profile is a warm operator contact.
- **Verified badge** — The $199/mo operator product. Lets a facility post an official response statement alongside their public FTI score. Not a credential, not a ranking boost — a response layer only. No verification required. Available today; the entry point from claim → paying customer.
- **Founding member** — An operator who purchases the Verified badge during the early access period at the locked $199/mo rate. 50 slots. The "founding member" framing is the relationship; the Verified badge is the product they're buying.
- **Credentialed membership** — The Month 12+ product. $200–$350/mo. Requires completing frank.'s human verification process. Not available yet. Pipeline: Claim → Verified badge → Credentialed membership.
- **Care Navigator** — A 16-chapter PDF guide written by Ron for families navigating nursing home placement. Covers care types, Medicare/Medicaid, facility evaluation, and the emotional dimensions of the process. Sold at `whatsfrank.com/book` for $27.99. Lives on the marketing site, not this repo. Day 1 revenue stream per the monetization plan.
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
- Two permanent search modes: **ZIP search** (proximity-based, with radius) and **name search** (full-text, no radius).
- Sort: **FTI score descending, always.** Distance is a tiebreaker in ZIP search only.
- Band filter tabs appear in both modes. ZIP search uses server-side counts via `count_facilities_by_band()` (accurate, no cap). Name search uses client-side counts from the returned results.
- Tabs are hidden if a band has zero facilities in the result set.
- Radius options (ZIP search only): 1, 5, 10, 15, 20, 25 miles.

### ZIP code resolution
- User enters a ZIP code → resolved to lat/lng via a **bundled CA JSON file** (server-side, in the API route). No external API, no Supabase table.
- PostGIS handles the radius query once a lat/lng pair is available.

### View counter
- Every facility page visit logs one row to `facility_views`.
- **Deduplication: one entry per IP per CCN per calendar day.** Raw page loads are not counted.

### FTI recalculation
- The scoring formula lives in `supabase/functions.sql` as a PostgreSQL function (`recalculate_all_fti()`). This is SQL, not JavaScript — intentional, because it processes all ~1,161 facilities entirely inside the database with no network round trips. Edit this file to change the formula, then re-run it in Supabase.
- `app/api/recalculate/route.ts` is the trigger endpoint: `GET /api/recalculate?secret=RECALCULATE_SECRET`. It calls the SQL function via Supabase RPC, then emails Ron a change summary via Resend.
- `recalculate_all_fti()` snapshots current scores to `facility_fti_history` before recalculating, preserving a full audit trail.
- Currently triggered manually. Automation (scheduled monthly run) is Phase 3.
- Phase 3 also includes per-facility score change notifications — when a credentialed facility's score changes, they receive a plain-English email explaining what changed and why.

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
- **Monthly refresh:** Currently manual — download NH_ProviderInfo CSV from CMS, upsert into `facilities`, run `recalculate_all_fti()`. CMS publishes this data on data.cms.gov via a public Socrata API (no auth required), so the download step is fully automatable — Phase 3 cron job will fetch directly from the API, eliminating the manual step. HCRIS (for F4) is published differently (annual zip files) and may still require a manual step.

---

## Pending — needs Ron's input before go-live

- **RBS response plan (July 2026):** CMS launches Risk-Based Surveys Sept 8, 2026, with a "High Performing Facility" icon on Care Compare + public qualified list from Sept 30 (180 of 1,164 CA facilities qualify). Ron/Board paused the project pending a path decision. Analysis and recommendation (don't pause; ship an RBS-ready release for Sept 30 including an Antipsychotic Use Key Finding from CMS measure 481): `reference_files/rbs_analysis_for_ron.md` (strategy) and `reference_files/cms_data_technical_reference.md` (dataset IDs, API patterns, verified numbers).

- **HCRIS data for F4:** Financial Transparency is hardcoded at 7/15 (provisional). HCRIS is a separate CMS system from NH_ProviderInfo — it contains annual SNF cost reports with direct care payroll breakdowns. Requires a separate download, parse, and CCN-join into the DB. Once imported, recalculate and recheck band distribution (current max score of 82 will rise and more Gold facilities may move to Platinum).
- **Beta Platinum threshold rollback:** `beta_fti_band` uses 81+ for display. Once HCRIS is imported and the Board confirms the formula, remove `beta_fti_band` from the DB, schema, search functions, and all frontend components — revert to reading `fti_band` everywhere.
- **F3 human verification flow:** Ron has staff ready to conduct reference interviews. No UI built yet for submitting those results into the system. TBD.
- **Exclusion rate:** Whether facilities below a certain score should be hidden from the directory entirely. TBD with Board (explicitly confirmed open as of June 25 meeting despite monetization doc implying all facilities stay visible).
- **Advisory Council:** Referenced in the original Platinum band description but undefined. Removed from scorecard until Ron defines it. What it is, who's eligible, what it does — TBD with Ron.
- **View counter threshold:** The counter shows "{X} families viewed this profile this month" but counts all visitors (operators, discharge planners, internal testing) — not just families. During beta with low traffic, an operator being pitched may see counts of 1–3 where most views were internal. Suggestion for Ron: hide the counter below a minimum threshold (e.g., 10 views) so it only appears when it's a meaningful signal. Low counts undermine trust rather than building it.
- **Legal entity formation:** Disclaimer and trademark language reference "frank." as a legal entity. LLC/corp formation needed before go-live.
- **Data Dispute intake form:** Disclaimer references a formal dispute process. Currently pointing to `hello@whatsfrank.com`. A real intake form is a precondition for launch per the disclaimer document.

---

## Future work (deferred, not forgotten)

- **National rollout** — Remove the California filter, process all ~14,700 certified facilities. Pre-requisite: FTI formula finalized, HCRIS data imported.
- **Frank's Take automation (Phase 3)** — See the Frank's Take glossary entry above. Automating generation via the Claude API with monthly refresh is Phase 3, billable work — the manual version is in the current release. Deficiency-level detail (Form 2567 ingestion) is not a hard dependency for Frank's Take itself, but would improve Key Findings' specificity once available.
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
