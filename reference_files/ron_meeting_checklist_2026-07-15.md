# Checklist — Call with Ron, July 15, 2026

Prepared by Vinicius (with Claude) from a grilling session on Ron's July 13 email (Consumer Reputation idea) and his follow-up on the Frank's Take samples / dropdown idea.

---

## 1. Consumer Reputation (his "run it live, don't store it" idea)

**Verdict to deliver:** Can't be done as he's picturing it — not a blending problem, a storage-duration problem. Yelp bans storing their content for more than 24 hours, period, so the monthly-batch-and-display pattern the rest of the site uses isn't available for this, blended or not, attributed or not. Live-per-pageview is technically legal but not recommended — unpredictable cost, third-party latency/failure risk in every real page load, nothing else on the site works that way.

- [ ] Deliver verdict, reference the two remaining options already in the July 8 doc: link-out only, or drop it from Key Findings.

---

## 2. The three Frank's Take samples he sent ("take a look at what I ran")

**Verdict to deliver:** Checked all three (Temple Park CCN 555019, Culver West CCN 55350, Westland House CCN 555143) against real Supabase data.

- [ ] Flag: the review-derived claims in all three ("an independent grading site," "twenty-plus reviews," aggregator quotes) are unverifiable and fall under the same Consumer Reputation problem as #1 — can't be sourced this way regardless of how Frank's Take gets built.
- [ ] Note (lower urgency, likely explainable): Culver West's turnover number was ~4 points off current DB data (60.6% claimed vs. 56.4% in Supabase). Probably our data lagging CMS's June 24 update rather than an AI error — CSV was last committed June 10. Worth mentioning as a live example of why refresh cadence matters, not as an accuracy indictment.
- [ ] Ask: how did he actually produce these three write-ups — his own Claude project, a one-off prompt, someone else? (Same open question from the July 8 doc, never answered.)

---

## 3. Frank's Take button/dropdown vs. the FTI factor explainer

**Question for Ron:** Does he want just Frank's Take on the standard facility page, or does he still want the generic factor-glossary Sheet (already decided July 8, not yet built) too? Make sure he understands these are two different things — one explains the scoring system generically, the other is a facility-specific verdict.

---

## 4. Doing Frank's Take now vs. Phase 3

**Confirmed on our side, just tell him:** A one-time AI-assisted batch (using data already in the DB) stays in current scope, not Phase 3 — Phase 3 billing is specifically about wiring generation into the recurring monthly regeneration, not about whether Claude helps write it.

- [ ] Flag two prerequisites before this can start: (a) the voice guide doesn't exist yet — he hasn't run the July 8 prompt against his Claude project; (b) whatever prompt generates this batch must be locked to verified structured fields only, no free-recall narrative flavor (direct lesson from #2).
- [ ] Ask: does he still want Key Findings as a separate bullet list, or everything folded into one Frank's Take-style narrative section (per his `franks_take_random` samples)?

---

## 5. Placement/design (our calls, just confirming he's aligned)

- [ ] Standard page: Frank's Take as an expandable section (teaser line + "read more") right after `ViewCounter`, before `KeyMetrics`.
- [ ] Platinum page: move Frank's Take to the top (right after the facility block, before the credentialing explainer), always-visible; make the credentialing explainer the collapsible one instead.
- [ ] Gut-check with Ron: does hiding the credentialing explainer behind a click undercut its role in his operator pitch use case? Our call either way, but worth asking since he's the one demoing this to operators.

---

## Build note for later (not for tomorrow)

- [ ] No accordion/collapsible primitive exists in `components/ui/` yet — needed once Frank's Take design is settled, serves both the standard-page and Platinum-page collapsible sections.
