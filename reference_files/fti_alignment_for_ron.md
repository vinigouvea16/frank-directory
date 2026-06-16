# FTI Score Alignment — Notes for Ron

### The clearest document: frank_fti_complete.html

The FTI Complete guide ("Two Scores. One System.") is the most complete and specific document in the set. It explicitly defines two separate scores:

- **Score 1 — Baseline Public Score**: Calculated from public CMS data alone. Published for every certified facility. No badge displayed. This is what the directory is supposed to show.
- **Score 2 — Full Credentialed Score**: Earned through four-tier human verification. Requires an application. Replaces the baseline on the member's profile. Badge displayed.

This answers the architectural question directly: the directory is supposed to show a public baseline score for all facilities. That's by design, not a workaround.

---

## What the baseline score is supposed to look like

The FTI Complete guide gives explicit scoring tables for the baseline version of each factor. Here's what the current script does vs. what the document specifies:

### Factor 1 — Sector Tenure & Track Record (20 pts)

| Years Under Current Ownership | Correct Points |
|-------------------------------|---------------|
| 15+ years, consistent ≥3-star | 18–20 pts |
| 10–14 years | 14–17 pts |
| 5–9 years | 10–13 pts |
| Under 2 years or recent ownership change | 0–5 pts |

Cap: 2+ affiliated 1-star facilities → Factor 1 capped at 10 pts.

**Script status:** Partially implemented. Needs to confirm the exact tier breakpoints match these ranges.

---

### Factor 2 — Regulatory Standing (25 pts) · Critical Factor

| Regulatory Status | Correct Points |
|-------------------|---------------|
| Clean record, no penalties in 3+ years | 22–25 pts |
| 1–3 minor deficiencies, fully resolved | 16–21 pts |
| Multiple deficiencies or resolved IJ | 10–15 pts |
| IJ within 24 months, resolved | 5–9 pts |
| Active enforcement / unresolved CMPs | 0 / Auto Decline |

Auto Decline triggers: Active OIG LEIE exclusion or active CMS payment suspension.

Caps: SFF designation → Factor 2 capped at 5 pts. Active federal staffing violation (F725–F728) → Factor 2 capped at 12 pts.

**Script status:** The enforcement flag logic is wrong. The script currently zeros all six factors when any payment denial appears in the CMS data — including historical ones. The correct behavior is an automatic decline for *active* payment suspensions only. Historical payment suspensions that have been resolved should not trigger the flag.

---

### Factor 3 — Human-Verified References (20 pts) — Provisional in Baseline

In the baseline score, no interviews are conducted. Factor 3 is scored from a CMS complaint proxy:

| Public Proxy Signal | Provisional Points |
|---------------------|-------------------|
| No ombudsman complaints, QM ≥3 stars | 12–14 pts (provisional) |
| 1–2 resolved complaints, QM 2–3 stars | 8–11 pts (provisional) |
| Multiple unresolved complaints or QM <2 stars | 4–7 pts (provisional) |

All Factor 3 points in the baseline are labeled provisional. They are replaced — often significantly — when actual reference interviews are conducted during credentialing.

**Script status:** Currently hardcoded at 10 pts. Needs to be calculated from QM rating and ombudsman complaint count per the table above.

---

### Factor 4 — Financial Transparency (15 pts)

| Financial Signal | Correct Points |
|------------------|---------------|
| DCR ≥70%, clean structure, clear ownership | 12–15 pts |
| DCR 60–69%, no material flags | 8–11 pts |
| DCR 50–59%, some opacity in ownership | 4–7 pts |
| DCR below 50% or unexplained transactions | 0–3 pts |

DCR = Direct Care Ratio, sourced from CMS HCRIS cost reports. Cap: DCR <50% → Factor 4 capped at 6 pts.

**Script status:** Currently hardcoded at 7 pts. Needs to be calculated from HCRIS data. This requires importing a separate CMS dataset (HCRIS cost reports) that the script doesn't currently use. This is the most complex factor to implement for the baseline.

---

### Factor 5 — Engagement Recency (10 pts)

| Activity Signal | Correct Points |
|-----------------|---------------|
| Active cert, current survey, current PBJ | 9–10 pts |
| Active, survey slightly overdue | 6–8 pts |
| Irregular PBJ or extended survey gap | 3–5 pts |
| Survey gap 24+ months or suspended cert | 0–2 pts |

Sources: active CMS certification status, most recent survey date, active Medicare/Medicaid billing, current Payroll-Based Journal submissions.

**Script status:** The script currently calculates this from staffing hours, which is the wrong input. F5 is about how current and active the facility's CMS certifications and filings are — not about staffing ratios. The right inputs (survey date, certification status, PBJ status) are in the CMS data we already have.

---

### Factor 6 — Requalification History (10 pts) — Always 10 in Baseline

In the baseline score, every facility that hasn't been previously credentialed receives the full 10 points as provisional credit. There is no history to evaluate because they haven't been in the frank. network. The document notes this is the one factor where the baseline may overstate performance — a facility that earns a credential and then lapses on requalification will see this factor drop.

**Script status:** Currently calculated from special focus / abuse flags, which is completely wrong. For the baseline, this should always return 10 pts for any facility not in the frank. member network.

---

## Score bands — confirmed

The FTI Complete guide and the Credentialing Operations Manual agree on these bands for the baseline public score:

| Range | Baseline Label | Note |
|-------|---------------|------|
| 85–100 | Platinum | Strong public record. No badge. |
| 70–84 | Gold | Strong public record. No badge. |
| 55–69 | Silver | Average public record. No badge. |
| <55 | Needs Attention | Significant issues visible to families. |

**There is no Bronze tier.** The current script has Bronze at 45–54, which doesn't appear in any of the four documents. The credentialing threshold is 55, not 45. Any facility scoring below 55 should show as Needs Attention.

For the credentialed score specifically, the label below 55 changes to "Not Credentialed" (application declined). But for the public directory baseline, "Needs Attention" is correct.

---

## What's still inconsistent across documents

The four documents mostly agree on the baseline design, but there are two remaining inconsistencies I need you to confirm:

**1. The Dev Spec (frank_dev_spec_FTI_Supabase.docx) uses different band thresholds:**

Platinum (90–100) · Gold (75–89) · Silver (65–74) · Average (50–64) · Below Average (35–49) · Concerns (<35)

These differ from every other document. If the Dev Spec was an early draft and the FTI Complete guide is the current version, these can be ignored. But I want to confirm that before discarding them — since the California pre-scored spreadsheet may have been scored against these thresholds, which would explain part of the 833-facility divergence.

**2. The Care Navigator uses yet another set of band labels:**

frank. Credentialed (80–100) · Above Average (65–79) · Average (50–64) · Below Average (35–49) · Significant Concerns (<35)

These are close to the Dev Spec thresholds, not the FTI Complete guide thresholds. This is the published consumer-facing document, so if it's still live it should match the directory. Are these labels outdated, or is this an intentional difference between how the directory presents scores vs. how the Care Navigator describes them?

---

## Preliminary comparison results

I ran the updated script (F3 from QM proxy, F5 from survey recency, F6 = 10) against your pre-scored spreadsheet and the May 2026 CMS California data.

| | Count |
|---|---|
| Total facilities in CMS California data | 1,164 |
| Facilities in your spreadsheet | 1,162 |
| Matched (in both datasets) | 1,160 |
| Exact match (< 0.5 pts difference) | 20 |
| Close (within 5 points) | 177 |
| Significant divergence (≥ 5 pts) | 963 |
| In your sheet but not found in CMS data | 2 |
| In CMS data but not in your sheet | 4 |
| Enforcement flag triggered | 212 |

**Band distribution from our updated scores:**

| Band | Count |
|---|---|
| Platinum | 0 |
| Gold | 817 |
| Silver | 129 |
| Needs Attention | 218 |

The divergence count went up from the initial run (833 → 963) because the updated formula now varies more by facility — F3 ranges from 5–13 pts based on QM star rating instead of being hardcoded at 10, and F5 varies based on how recent the last CMS survey was. This is the expected behavior of a formula that actually differentiates between facilities.

The 0 Platinum facilities is a direct consequence of F4 being capped at 7 pts (provisional, pending HCRIS data). F4 can be worth up to 15 pts — once real financial data is imported, a meaningful portion of the top Gold facilities will likely move into Platinum.

The 212 enforcement flags remain high because the CMS data field (`Number of Payment Denials`) counts all historical payment denials, not just currently active ones. This is the single largest remaining source of divergence with your spreadsheet. Confirming that only active suspensions should trigger the flag (question #3 below) would bring a significant number of those 218 "Needs Attention" facilities back into scored territory.

---

## What I need from you to move forward

### 1. Confirm the FTI Complete guide is the authoritative baseline definition

I'm treating `frank_fti_complete.html` ("Two Scores. One System.") as the correct baseline specification. If that's right, I can implement F3, F5, and F6 from the scoring tables in that document. F4 requires HCRIS data which I'll need to import separately.

### 2. Which thresholds were used to score the California spreadsheet?

The Dev Spec uses Platinum at 90+, the FTI Complete guide uses Platinum at 85+. If your spreadsheet was scored against the Dev Spec thresholds, the bands won't match even if the raw scores are close. Knowing which set was used would help me understand the 833 divergences better.

### 3. Enforcement flag: active only, confirmed?

Confirming that the enforcement flag should only trigger on **currently active** CMS payment suspensions, not historical ones. This alone would probably resolve a large chunk of the 833 divergences, since CMS stores all historical enforcement actions in the same field.

### 4. The missing facilities

After re-running against the May 2026 CMS data, only 2 facilities from your spreadsheet are missing from our CMS dataset (down from 162 in the initial run — the previous gap was due to using an older CMS export). There are 4 facilities in the CMS data that don't appear in your spreadsheet. These are likely newly certified facilities added since your spreadsheet was scored. No action needed unless you want to confirm those 2 missing CCNs specifically.

### 5. HCRIS data

Factor 4 (Financial Transparency) requires HCRIS cost report data for the direct care ratio calculation. Do you have this already imported somewhere, or should I pull it from cms.gov/data-research/statistics-trends-and-reports/cost-reports as a separate import step?

---

Once I have the above, I can update the scoring logic, re-run the full comparison, and align the band thresholds before anything goes public. None of this blocks the rest of the build — but the scores need to be resolved before California goes live.

Happy to walk through any of this on a call if it's easier than writing it out.

---

## Pending — needs Ron's input before go-live

These items are blocking launch and cannot be resolved on the development side:

- **FTI algorithm calibration:** The updated formula (F3 from QM proxy, F5 from survey recency, F6 = 10) has been run against the full California dataset — results are in the comparison table above. The main remaining lever is the enforcement flag (question #3): confirming active-only would immediately remove a large number of false "Needs Attention" classifications. Once you answer the five questions above, a final calibration pass can be done before go-live.
- **Bronze band threshold:** The directory currently shows a Bronze tier at 45–54, marked provisional. This doesn't appear in the FTI Complete guide or the Operations Manual. Pending confirmation from you and the Board on whether this tier exists and where the threshold sits. Once confirmed, it's a one-line change to the scoring function.
- **Legal disclaimer copy:** The footer and facility pages currently use placeholder legal text. Your attorney needs to provide the final approved copy before the directory goes live. This cannot be substituted with a draft.

---

## What's been completed — Phase 2

For reference, here's what's been built and is ready:

- Full directory app — search by ZIP/radius, results sorted by FTI, all ~1,161 California facilities loaded
- Facility detail pages at `/facility/[ccn]` with FTI score, band badge, all CMS data fields
- FTI scoring function in Supabase (`calculate_fti()`) — computes all six factors from CMS data, with band assignment and enforcement flag logic. Calibration pending the formula confirmation above.
- Claim flow — modal on facility page, submissions trigger email notification to `hello@whatsfrank.com`
- Founding member CTA — subtly placed on homepage and facility pages
- View counter — deduped by IP + CCN + day, powers "X families viewed this month"
- Full responsive layout, brand fonts (DM Sans + Nunito Sans), shadcn/ui components

### Added after our meeting on June 16

- **Search by facility name** — new search mode added alongside the existing ZIP search. Users can switch between "ZIP Code" and "Facility Name" tabs in the search bar. Name search is nationwide (not radius-limited) and uses a case-insensitive partial match against the facility name.
- **Expanded radius options** — the radius selector now offers 1, 5, 10, 15, 20, and 25 miles (was 5/10/25).
- **Band filter bug fixed** — at larger radii (20–25 miles), selecting a band like Silver or Needs Attention was returning zero results because the filter was applied client-side on the top 50 results, which were all Gold or Platinum. The filter is now applied server-side inside the Supabase query, so each band returns up to 50 facilities of that specific band within the chosen radius.
- **FTI score history tracking** — a new `facility_fti_history` table snapshots every facility's scores before each recalculation. A `get_fti_changes()` function surfaces facilities with significant score movement (default: delta ≥ 5 pts). The `/api/recalculate` endpoint triggers recalculation and sends a summary email via Resend.
- **FTI formula corrections applied** — F3 now uses the QM star rating as a proxy (replacing the hardcoded 10 pts); F5 now uses most-recent survey date recency (replacing the staffing-hours calculation); F6 now correctly returns 10 pts for all non-credentialed facilities per the FTI Complete spec. F4 remains at a provisional 7 pts pending HCRIS import (Phase 3). Bronze band has been fully removed from the scoring logic and UI.

---

## Phase 3 roadmap — separate engagement

Everything below is outside the current Phase 2 scope. Documented here so the roadmap is visible and nothing gets lost between now and when we pick it back up.

### Architecture note — two codebases, one experience for the user

The frank. product will live across two separate codebases going forward, but the end user will never notice the difference:

- **whatsfrank.com** (landing page repo) — the brand entry point. Will house the homepage, the book page at `/book`, and navigation links to the directory. Deployed on Vercel under Ron's account, domain managed on GoDaddy.
- **directory.whatsfrank.com** (this repo) — the directory app. Separate deployment, separate infrastructure. Linked from the landing page as a subdomain, so from the user's perspective it feels like one product.

Keeping them separate is intentional: different update cycles, different data infrastructure, different scaling requirements. The landing page can be updated independently of the directory and vice versa.

### Immediate next items (bridge work)

These are smaller items that connect Phase 2 to Phase 3. Some may be included as part of wrapping up Phase 2, others as the start of Phase 3:

- **whatsfrank.com → `/book`** — Convert the book landing page (`frank_landing_page_book.html`) to Next.js within the whatsfrank.com repo. Update the Care Navigator section on the homepage to link here instead of directly to Stripe.
- **whatsfrank.com → directory CTA** — Add a section on the landing page introducing the directory and linking to `directory.whatsfrank.com`. One new section, consistent with the existing brand.
- **Stripe integration update** — Route the book purchase flow through `/book` rather than a direct Stripe link. Requires updating the existing Stripe configuration.
- **Domain & deployment migration** — Transfer both repos to Ron's GitHub, redeploy on Ron's Vercel account. Update GoDaddy DNS to add the `directory` CNAME. One-time setup, no user-facing changes.

### Phase 3 — core product features

- **National rollout** — Remove the California filter, process all 14,742 certified facilities nationwide. Pre-requisite: FTI scoring finalized and HCRIS data imported for Factor 4. This unlocks the full market.
- **Facility portal** — Operator-facing authenticated view showing the full consultant-grade scorecard: every factor scored with every data source cited, specific improvement action plan, role-based views for each department head (DON, CFO, Admissions, etc.). This is the primary B2B revenue product described in the Operations Manual.
- **Inspection narrative layer** — Ingest CMS Form 2567 inspection PDFs per facility, run LLM summarization to surface deficiencies in plain English: abuse, neglect, falls, staffing flags. Display on the facility page alongside the FTI score. A placeholder table (`facility_inspections`) already exists in the schema. No competitor currently does this at scale — highest-priority differentiator.
- **AI-generated facility narratives** — Four per-facility content blocks generated at scale: (1) "frank.'s take" — plain-language narrative of what the data means for a family; (2) Red flags — specific deficiency codes and dates; (3) Green flags — what's working; (4) Tour questions tailored to each facility. Depends on the Form 2567 pipeline above.
- **Side-by-side comparison page** — `/compare` route showing up to 5 facilities in a detail grid with expandable cards. Depends on the AI narrative content above.

These features collectively represent the gap between a public data aggregator and a defensible, differentiated intelligence product. They're the reason frank. is worth more than a CMS star-rating lookup.

Phase 3 scoping, timeline, and pricing to be discussed once Phase 2 is fully signed off.
