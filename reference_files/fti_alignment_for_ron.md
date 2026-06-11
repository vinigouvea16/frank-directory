# FTI Score Alignment — Notes for Ron

Hi Ron,

As part of building the directory, we ran a comparison between the FTI scores in the spreadsheet you provided and the scores our system generates from the raw CMS data. The goal was to make sure both line up before anything goes public.

The short version: they don't match yet, and that's expected at this stage. This note explains what we found and what we need from you to fix it.

---

## What we did

We took your pre-scored California spreadsheet (1,162 facilities) and compared every FTI score and band against what our system calculated from the same CMS government data. We ran this check for every single facility.

---

## Results

| | Count |
|---|---|
| Total facilities compared | 1,162 |
| Exact match | 3 |
| Close (within 5 points) | 164 |
| Significant divergence | 833 |
| In your sheet but missing from CMS data | 162 |

833 out of 1,162 facilities diverge significantly. That sounds alarming, but it's not a bug — it means the scoring formula we have doesn't fully match the formula you used. We need your help to close that gap before launch.

---

## The three things we need from you

### 1. The actual scoring formula

The formula we're working from is a simplified draft. It covers the broad strokes (years in operation, penalty counts, staffing hours, special focus status) but it's clearly missing factors that matter in your model. Many facilities that you rated in the 30–50 range, our system is scoring 70–80. That gap is too large to be a rounding issue — there are inputs in your formula that we don't have yet.

**We need:** The actual weights and inputs you used to calculate the FTI scores in your spreadsheet. Even a written description of how each factor is calculated would be enough to work from.

### 2. Clarification on the enforcement flag (the "zero score" facilities)

In our system, any facility with a payment denial on record from CMS automatically gets a score of 0 and is marked as Needs Attention. But your spreadsheet gives many of those same facilities normal scores (50, 60, 70+). 

Our best guess: CMS tracks all historical payment denials, including old ones that were resolved years ago. Your formula probably only flags facilities with *active* enforcement actions — not historical ones.

**We need:** Confirmation of what triggers the zero-score/enforcement flag in your model. Is it active enforcement only? And if so, where do you source that information — is it the same CMS data, or a separate source like OIG?

### 3. The 162 facilities in your sheet that we can't find

Your spreadsheet includes 162 facilities that don't appear in the CMS Nursing Home Provider data we downloaded. Some of them have unusual ID numbers (starting with "555" instead of the usual "55" format for California).

**We need:** Clarification on where these facilities come from. Are they a different facility type, a different CMS data file, or intentionally included from a separate source?

---

## Next steps

Once we have the above, we can update the scoring formula, re-run it across all 1,162 California facilities, and do another comparison pass. The goal is to get to a point where our system and your spreadsheet are in close agreement before we go live.

None of this blocks the build — the rest of the site is moving forward in parallel. But the scores need to be right before we flip the switch on California.

Let us know if it's easier to jump on a call to walk through the formula rather than writing it up.
