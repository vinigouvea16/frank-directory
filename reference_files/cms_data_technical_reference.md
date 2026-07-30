# CMS Provider Data Catalog — Technical Reference for frank.
*Verified July 24, 2026, against live data.cms.gov. Companion to `rbs_analysis_for_ron.md` — that doc is the strategy narrative; this one is the implementation-grade detail so any future session (human or AI) can pick this up without re-deriving it.*

---

## 1. The Provider Data Catalog (PDC) API

Base pattern for querying any PDC dataset:

```
https://data.cms.gov/provider-data/api/1/datastore/query/{DATASET_ID}/0
```

- **Max `limit` per request: 1500** (validated — 2000 returns a 400). CA has 1,164 facilities, so single-request pulls work for CA-scoped queries.
- Filtering uses URL-encoded `conditions` params:
  `?limit=1500&conditions[0][property]=state&conditions[0][value]=CA&conditions[1][property]=measure_code&conditions[1][value]=481`
  (brackets URL-encoded: `conditions%5B0%5D%5Bproperty%5D=...`)
- Full dataset listing: `https://data.cms.gov/provider-data/api/1/metastore/schemas/dataset/items` (filter on `theme` containing "Nursing").
- Bulk CSV download URLs are in each dataset's `distribution[].downloadURL`.
- Refresh: monthly for the primary nursing home tables (June 2026 release checked; `nextUpdateDate` was 2026-07-29).
- This is US government public-domain data: storing, displaying, benchmarking, and blending are all permitted — none of the Yelp/Google ToS restrictions apply.

## 2. Nursing home dataset IDs (June 2026 catalog)

| ID | Title | Relevance to frank. |
|---|---|---|
| `4pq5-n9py` | Provider Information | Already frank.'s core source (as NH_ProviderInfo CSV). Also has per-facility footnote columns and chain-average ratings (useful for the chain-pattern Key Finding). |
| `djen-97ju` | MDS Quality Measures | **Measure 481 lives here** (see §3). One row per facility per measure; quarterly scores + 4-quarter average. |
| `xcdc-v8bm` | State US Averages | Official benchmarks, one wide row per state + `NATION`. No need to hardcode averages. |
| `r5ix-sfxw` | Health Deficiencies | **Itemized citations**: F-tag code, description, scope/severity, inspection date, correction status; one citation per row, last 3 survey cycles. Partly obsoletes the "Form 2567 PDF pipeline needed for itemized detail" assumption — structured facts are here; only inspection narrative text still requires PDFs. |
| `g6vv-u9sr` | Penalties | Itemized fines & payment denials (date, type, amount, denial start/length) — richer than the aggregate `total_penalty_count`/`total_fines_amount` frank. stores today. |
| `y2hd-n93e` | Ownership | Per-owner records incl. role types. |
| `tbry-pc2d` | Survey Summary | Per-inspection summary counts, 3 cycles. |
| `svdt-c123` | Inspection Dates | All inspection dates incl. complaint & infection-control surveys. |
| `ijh5-nb2v` | Medicare Claims Quality Measures | Claims-based QMs (rehospitalization, ED visits). |
| `ifjz-ge4w` | Fire Safety Deficiencies | Itemized fire-safety citations. |
| `hicp-9999` | State-Level Health Inspection Cut Points | State health-inspection score percentile ranges — needed to approximate RBS criterion #8 ("better half of state"). |

Data dictionary (column definitions + footnote crosswalk): `https://data.cms.gov/provider-data/sites/default/files/data_dictionaries/nursing_home/NH_Data_Dictionary.pdf` (June 2026 edition verified).

## 3. Measure 481 — long-stay antipsychotic use

Dataset `djen-97ju`, `measure_code = "481"`, `measure_description` = "Percentage of long-stay residents who received an antipsychotic medication", `resident_type` = "Long Stay", `used_in_quality_measure_five_star_rating` = Y.

Key columns: `cms_certification_number_ccn` (join key; note CCNs may carry letters, e.g. CA distinct-part facilities use `05Axxx`), `q1..q4_measure_score`, `four_quarter_average_score`, `footnote_for_four_quarter_average_score`, `measure_period` (was 2025Q1–2025Q4), `processing_date`.

Related measures in the same file: `434` (short-stay newly received antipsychotic), `452` (long-stay antianxiety/hypnotic), `409` (long-stay physically restrained).

**Benchmarks** (dataset `xcdc-v8bm`, column `percentage_of_long_stay_residents_who_received_an_antipsych_9fac`, processing 2026-06-01):
- NATION: **15.45%** · CA: **11.73%**

**CA distribution (July 24, 2026 pull; 1,060 of 1,164 facilities with numeric scores):**
mean 11.7 · median 9.2 · p75 14.3 · p90 21.6 · 128 facilities >20% · 47 >30% · 86 >2× CA avg.

**Footnote codes on this measure** (from NH Data Dictionary Table 15):
- `9` — "The number of residents or resident stays is too small to report." (82 CA facilities)
- `10` — "The data for this measure is missing or was not submitted." (5 CA facilities)
- `21` — **"The accuracy of the data for this measure could not be validated by CMS."** (17 CA facilities) — the public footprint of the QSO-23-05-NH schizophrenia-coding audit suppression (failed audit ⇒ this measure suppressed 12 months, QM star downgraded). **Copy rule: quote CMS's wording; never claim "failed a schizophrenia audit" per facility — the footnote doesn't assert that.**

**The 17 CA facilities with footnote 21 (July 2026):** 055052 California Post-Acute Care (Lynwood) · 055952 Torrance Care Center West · 056114 East Terrace Rehab & Wellness (LA) · 555099 Lakewood Healthcare (Downey) · 555119 Saint Vincent Healthcare (Pasadena) · 555330 Riverside Postacute Care · 555565 Artesia Palms Care Center · 555574 Stoney Point Healthcare (Chatsworth) · 555659 San Diego Post-Acute (El Cajon) · 555677 Hawthorne Healthcare & Wellness · 555707 Imperial Care Center (Studio City) · 555715 Colonial Gardens (Pico Rivera) · 555781 Villa Del Rio (Bell Gardens) · 555831 Herman Health Care (San Jose) · 555865 Huntington Healthcare (LA) · 555875 Channel Islands Post Acute (Santa Barbara) · 555890 Hillcrest Nursing Home (San Bernardino)

**Beta-Platinum facilities' rates (July 24 pull):** Bella Vista 555870: 1.56 · Cedarwood 055296: 4.17 · Community Subacute 055258: 6.06 · Alta Vista 055042: 11.94 · Marycrest 055196: 13.68 · **SF Towers 555728: 24.00** (~2× CA avg; flagged in the Ron doc).

**Honesty caveat baked into the feature design:** CA's highest rates (85–100%) are geropsychiatric/behavioral facilities (Crestwood chain, La Paz Geropsychiatric, etc., many with `05A` CCNs) where high use is legitimate. The Key Finding must show the number + both benchmarks + a population caveat in copy — threshold logic alone would defame legitimate specialty providers.

## 4. Antipsychotic Key Finding — implementation sketch

1. Import script following the `supabase/seed/import_csv.ts` pattern (or API pull per §1) → new columns on `facilities` or a small `facility_quality_measures` table: `antipsychotic_pct numeric`, `antipsychotic_footnote text`, `measure_period text`.
2. Benchmarks pulled from `xcdc-v8bm` at import time (store CA + national), not hardcoded.
3. Key Finding threshold logic (proposal, needs Ron sign-off): flag when `> 1.5× state avg`; separate, stronger finding when footnote 21 present (CMS-verbatim wording). Population caveat sentence always included on flagged facilities.
4. Monthly refresh rides the existing recalculation cadence. No FTI formula change in v1 — display-only Key Finding first; folding into F3 is a later Board conversation.

## 5. RBS — operational facts and open items

- Memo QSO-26-14-NH (`reference_files/RBS.pdf`): surveys begin **Sept 8, 2026**; trophy icon + public qualified-facility list on the PDC from **Sept 30, 2026**, updated quarterly (March/June/Sept/Dec lists).
- CA: **180/1,164 qualify (15.46%)**; 328 CA facilities (28.18%, ~2× national) excluded by the schizophrenia-coding criterion (Appendix D, state-level only).
- Qualifying criteria (Appendix A) approximable from data frank. already has or can pull: 5-star overall, 3+ star staffing, no harm/IJ/SQC citations last cycle (→ `r5ix-sfxw`), surveyed within 18 months, no staffing waivers, passed PBJ/MDS audits (not public per-facility), health inspection score better half of state (→ `hicp-9999` + provider info), no ownership change since last standard survey, not SFF candidate, schizophrenia-dx criterion (not public per-facility).
- **Open until Sept 30:** whether the published list includes per-facility exclusion reasons (expectation: qualifiers only). Ingestion plan: quarterly pull, CCN join, boolean `rbs_qualified` + display data point + explainer page.

## 6. Related CMS memos

- **QSO-26-14-NH** (Jul 16, 2026) — RBS national implementation. Local copy: `reference_files/RBS.pdf`.
- **QSO-23-05-NH** (Jan 18, 2023) — schizophrenia coding audits; the mechanism behind footnote 21 on measure 481.
- OIG issue brief **OEI-02-23-00201** (Mar 2026) — antipsychotic/schizophrenia coding oversight background.
