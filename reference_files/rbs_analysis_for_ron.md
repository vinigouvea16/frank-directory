# CMS Risk-Based Survey (RBS) — What It Means for frank.
*July 24, 2026 · Prepared by Vinicius (with Claude) from the QSO-26-14-NH memo and verification against live CMS data*

This covers three things: what the RBS actually changes (and doesn't), a significant discovery that came out of digging into one of its qualifying criteria, and a recommendation on the pause.

---

## 1. What the RBS actually is, stripped down

CMS's survey budget has been flat since 2015 and there's a national backlog of overdue inspections. The RBS lets state agencies give their best-performing facilities a **half-length recertification survey** (smaller resident sample, fewer surveyors) so they can redirect staff to complaint investigations and the backlog.

It is a **resource-allocation reform, not a rating reform.** The five-star system, the public datasets frank. is built on, the survey obligations — all unchanged. An RBS survey is still a standard recertification survey: it produces a survey date, a Form 2567, and citations, exactly like before.

Two consumer-facing things *are* new:

- **September 8** — RBS surveys begin (based on state survey schedules).
- **September 30** — a **"High Performing Facility" trophy icon** appears on Care Compare profiles of qualifying facilities, and the qualified-facility list is published on the CMS Provider Data Catalog, updated quarterly.

**California numbers (Appendix D, June 2026 data):** 180 of 1,164 facilities qualify — **15.46%**, above the national 12%. The most common disqualifiers in CA: not having a 5-star overall rating (76% of facilities) and a health inspection score in the worse half of the state.

---

## 2. Does this threaten frank.? Factor by factor

**Data pipeline — no impact.** Same files, same refresh cadence, same fields. Nothing frank. ingests changes.

**F5 (CMS Filing Recency) — mild positive.** The backlog reduction means survey dates get fresher across the board, which makes F5 more meaningful, not less.

**F2 (Regulatory Standing) — a footnote for later.** RBS facilities get half the onsite scrutiny. CMS's pilot says findings were comparable, but structurally, lighter surveys on top facilities may mean slightly cleaner regulatory records at the top going forward. Not actionable now, but worth a line in our methodology notes eventually — being upfront about the limits of the underlying data is exactly the frank. brand.

**F1 (Tenure) — worth reopening with the Board.** The RBS disqualifies any facility with **an ownership change since its last standard survey**. CMS itself treats recent ownership change as a risk marker — which is the signal we removed from F1 after the June discussion. frank. wouldn't be out on a limb restoring some version of it.

**The trophy icon vs. the Platinum pitch — the real question.** Come September 30, the ~180 CA facilities you most want to pitch will have a free, government-issued badge. "Why pay frank. when CMS just gave me a trophy?" is an objection you will hear. Here's why it doesn't kill the pitch, and actually sharpens it:

1. **The icon is binary and unexplained.** Have it or don't. No score, no narrative, nothing a family can act on. frank. is the explanation layer CMS refuses to build — that's unchanged.
2. **It measures survey-efficiency eligibility, not family-facing trust.** Passed PBJ audits, surveyed within 18 months, diagnosis-coding patterns — internal triage signals families can't interpret. Interpreting is frank.'s market.
3. **CMS is stepping back exactly where frank. steps in.** RBS means the government will collect *less* firsthand information about top facilities — half the onsite time, smaller samples. Public data on the best facilities gets thinner from here. Independent human verification (reference interviews, financial review — frank. credentialing) becomes **more** valuable, not less. CMS just widened the gap frank. was built to fill.
4. **88% of facilities get nothing.** The icon says nothing about the other 984 CA facilities. frank. scores the whole distribution — which is where families actually need help.

---

## 3. The schizophrenia criterion — and what we found when we pulled the thread

One RBS disqualifier deserves its own section: *"Two or more long-stay residents aged 65+ with a post-admission schizophrenia diagnosis."*

### Why that criterion exists

CMS publicly reports the percentage of long-stay residents on **antipsychotic medications** — sedating elderly residents instead of staffing adequately ("chemical restraint") is a known abuse pattern. But the measure **excludes residents diagnosed with schizophrenia**, since antipsychotics are legitimate treatment for it. That exclusion created a loophole: facilities coding residents with *new* schizophrenia diagnoses to make their antipsychotic numbers look better. The tell: schizophrenia onsets in early adulthood, so a 65+ resident newly diagnosed *after admission* to a nursing home is medically implausible. This blew up publicly (NYT investigation, OIG report), and CMS has been auditing schizophrenia coding since January 2023 (memo QSO-23-05-NH) — facilities that fail get their QM star downgraded and the antipsychotic measure suppressed for 12 months.

**The California angle:** 328 CA facilities — **28.18%** — trip this criterion, nearly **double** the national 15.22%. It's the single biggest RBS exclusion reason in California after the star-rating floors. And notably, California's *reported* antipsychotic rate (11.7%) is below the national average (15.45%) — which is exactly the pattern the loophole would produce.

### What we verified (against live CMS data, July 24)

- The facility-level antipsychotic rate is public: **MDS Quality Measures dataset, measure 481**, one row per CCN, refreshed monthly. US government public-domain data — unlike Yelp/Google, we can store it, display it, and benchmark it freely. Zero ongoing cost.
- Official benchmarks come from the same source on the same schedule: **national 15.45%, California 11.73%.**
- **17 California facilities** currently carry **footnote 21** on this measure: *"The accuracy of the data for this measure could not be validated by CMS"* — the public footprint of the schizophrenia-audit suppression mechanism. Precision matters here: frank. cannot claim a facility "failed an audit" (the footnote doesn't say that per-facility), but frank. *can* quote CMS verbatim — "CMS could not validate the accuracy of this facility's antipsychotic data." Factual, sourced, and strong enough on its own.

### The finding you should see before your next pitch

We checked the six beta-Platinum facilities:

| Facility | Long-stay antipsychotic rate | Context (CA avg 11.7%) |
|---|---|---|
| Bella Vista (Lemon Grove) | 1.6% | Excellent |
| Cedarwood Post Acute (Sacramento) | 4.2% | Excellent |
| Community Subacute (Fresno) | 6.1% | Good |
| Alta Vista (Riverside) | 11.9% | Average |
| Marycrest Manor (Culver City) | 13.7% | Slightly above average |
| **San Francisco Towers** | **24.0%** | **~2x CA average, above national** |

SF Towers holds a top-of-state FTI (82) while its antipsychotic rate is double the California average. The current FTI can't see this — F3 only reads the aggregate QM star rating. It doesn't automatically mean something is wrong (see the caveat below), but it's better that we caught it internally than a family or a journalist catching it on a facility frank. branded Platinum.

### One honesty caveat that shapes the feature

California's highest antipsychotic rates belong to **geropsychiatric and behavioral health facilities** (rates of 85–100%), where heavy antipsychotic use is legitimate treatment, not abuse. A naive "high number = red flag" would defame legitimate specialty providers — the one failure mode frank.'s brand can't afford. The design consequence: the Key Finding shows the number, both benchmarks, and a population caveat in the copy. Nuance in words, not just a colored badge.

### Bonus discovery from the same dig

The CMS catalog includes a **"Health Deficiencies"** dataset: itemized per-citation records — F-tag code, description, severity grade, inspection date, correction status — as a clean CSV covering the last three survey cycles. We had been assuming itemized deficiency detail required the Phase 3 "Form 2567 PDF + AI pipeline." That's partly wrong: the narrative *text* still needs the PDFs, but the structured facts are already downloadable today. This meaningfully shrinks the gap for the "specific deficiency detail" Key Findings category from the July 8 doc.

---

## 4. Recommendation: don't pause — re-aim

Waiting until September 8 doesn't buy the Board any information. September 8 is when surveys *start* — nothing about frank.'s environment changes that day. The informative date is September 30 (icon + public list), and everything frank. would do about it is already knowable today from the memo's appendices.

Meanwhile, the items actually gating launch are untouched by RBS: the HCRIS import (F4), legal entity formation, the dispute intake form, Board confirmation of band thresholds, the Frank's Take voice guide and first batch, the credentialing intake UI. Every week paused on those burns runway for zero de-risking.

**Proposed plan instead of a pause:**

1. **Proceed now** on all RBS-unaffected workstreams (everything listed above).
2. **Ship an "RBS-ready" release timed to September 30:**
   - Ingest the quarterly qualified-facility list; show a clearly-labeled "CMS High Performing (RBS-qualified)" data point on facility pages.
   - Publish a plain-English explainer page — families *will* search "what is the trophy icon on Care Compare," and frank. should be the answer. Real SEO/authority play with a hard deadline.
   - Add the **Antipsychotic Use** Key Finding (measure 481 + benchmarks + footnote-21 flag) — the feature this document just validated end to end.
3. **Review Platinum pitch messaging** once icons are live, positioned as: "CMS agrees you're top-tier — frank. is the score that explains why, and the response layer CMS doesn't offer."
4. **One line not to cross:** selling facilities help *qualifying* for RBS would sit too close to "consulting to improve a score we assign." The criteria are CMS's, not ours, so it's arguably distinguishable — but it's a Board-level ethics call, flagged before anyone builds it.

**Still open until September 30:** whether the published RBS list includes per-facility exclusion reasons (Appendix D only gives state-level counts; our expectation is the list only names qualifiers). That is the one item that legitimately has to wait.

---

*Sources: CMS memo QSO-26-14-NH (RBS national implementation); CMS memo QSO-23-05-NH (schizophrenia coding audits); CMS Provider Data Catalog — MDS Quality Measures, State US Averages, and NH Data Dictionary (June 2026); HHS OIG issue brief OEI-02-23-00201. All facility-level figures pulled live from data.cms.gov on July 24, 2026.*
