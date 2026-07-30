# Key Findings + Frank's Take — Scoping Notes for Ron
*July 8, 2026 · Prepared by Vinicius*

This covers the two new sections we're planning for the facility page: **Key Findings** (a short bullet list) and **Frank's Take** (the narrative paragraph), pulled together into a summary/TLDR at the top of the page. This is scoped from the `FTI_Samples_v1.docx` you sent over — thank you, it's a great reference for tone and format.

Note: the factor breakdown in that sample doc (labels, score bands, the 4-tier system) is a separate, already-flagged conversation — not covered here. This doc is only about Key Findings and Frank's Take.

---

## What each one is

**Key Findings** — A short list of specific, notable data points about a facility, each with a label and one to two sentences of context (e.g. "Staffing — Above Average," "Penalty History — Critical Flag"). This is **rule-based, not AI-generated** — it's assembled from thresholds against the facility's own CMS data (fines above $X, staffing hours vs. a benchmark, etc.), the same way the rest of the site works today. No Claude API involved, no ongoing cost per facility.

**Frank's Take** — The free-text narrative paragraph in frank.'s voice, synthesizing everything (Key Findings + FTI factors) into a plain-English read, like the three examples in your sample doc.

---

## Frank's Take — the phasing, and where billing changes

We're adding Frank's Take in this version, but there are two very different versions of it:

1. **Now:** written "manually" (by you or even Claude), the same way the three examples in your sample doc were written. No automation, no per-facility generation cost.
2. **Phase 3:** generated automatically via the Claude API, refreshed monthly alongside the FTI recalculation job. This is a materially bigger scope — a structured prompt, a voice-calibration pass on the first batch (this was already flagged before), and an ongoing monthly cost every time it regenerates.

**This is the point where it becomes a billable Phase 3 item**, separate from what's shipping now. Flagging this early so it's not a surprise later — the manual version is now included in current scope; the automated, auto-refreshing version is new work.

---

## A prompt for your Claude — building a "Frank's Voice Guide"

Quick question first: **how were the three sample write-ups in your docx actually produced** — did you write them yourself, or did was it Claude itself already? We're assuming "manual" means a person writing these for this version, but if you're already using AI to draft them, that changes the plan below — the voice guide might need to go straight into that existing process instead of being a new step.

Assuming it's manual for now (by you, or us): here's a way to make that faster and more consistent — a prompt for whatever Claude project you already have set up with frank.'s materials (the Care Navigator book, etc.), that produces a standalone **voice guide** — a written spec of how Frank actually talks, that whoever ends up writing these can reference for every facility, and that becomes the starting point for the Phase 3 automated version later.

**Before you run it — pick a few files, not everything.** Don't attach the entire book or every piece of frank.-related writing to this — a big, unfocused pile of source material makes it harder for Claude to isolate a clean, consistent voice, because it ends up blending "how Frank explains Medicaid paperwork" with "how Frank levels with a family about a bad facility," and those aren't the same register. Pick 3–5 pieces where you're actively talking to a family and making a judgment call — not reference or procedural chapters. Fewer, sharper examples beat comprehensive coverage here.

**The prompt:**

```
I want you to analyze the writing I've attached and produce a standalone
markdown file called franks-voice-guide.md — a practical style guide for
writing in my voice ("Frank," from frank., a nursing home directory and
trust index for families).

I've deliberately selected a small set of passages where I'm speaking
directly to a family and making a judgment call about a facility or a
decision they're facing — not procedural or reference material. Base the
guide only on these passages, not on general assumptions about what a
"trustworthy advisor" voice sounds like.

Structure the output as:

1. Voice summary — 2-3 sentences characterizing the voice as a whole.
2. Core principles — the values evident in how I write (e.g. directness,
   refusal to soften bad news, respect for the reader's intelligence).
   Ground each one in a specific example from the attached text.
3. Sentence and paragraph patterns — typical sentence length and
   structure, how paragraphs build to a point, how I move between facts
   and judgment.
4. Vocabulary — words and phrasings I actually use, and words/phrasings
   that would sound wrong in my voice (e.g. corporate hedging, marketing
   language, false comfort).
5. Do / Don't list — a short, concrete checklist someone else could use
   to check a draft against my voice.
6. Three annotated examples — pull three short passages verbatim from
   what I attached, and for each, explain specifically what makes it
   sound like me.

Keep the guide practical and specific enough that someone who has never
read my writing could use it to draft something in my voice and get it
right on the first attempt. Avoid generic advice that could describe any
"direct, honest" writer — everything in the guide should be traceable to
something actually in the attached material.
```

The output (`franks-voice-guide.md`) is what gets used going forward — as a manual reference now, and later as the calibration spec for the Phase 3 automated version, so the voice doesn't drift between how you write it by hand and how Claude generates it once that's automated.

---

## Key Findings — what data we actually have vs. what your sample references

I checked your sample doc's Key Findings against what's actually in our database today. Some categories are ready to go now; a few need something we haven't built yet.

| Key Finding category (from your sample) | Status | Notes |
|---|---|---|
| Staffing vs. benchmark (e.g. "4.30 hrs vs. national average of 3.85") | ✅ Ready | We have the raw hours data (`rn_hours_per_resident`, `aide_hours_per_resident`); we just need to agree on and hardcode the benchmark number(s) to compare against. |
| Regulatory/penalty flags (e.g. "$259,675 in fines across 3 penalties") | ✅ Ready | We have total fines and penalty counts today. |
| Ownership stability (e.g. "4 named owners since 2014") | ✅ Ready | We track `ownership_changes` and `years_in_operation`. |
| Chain affiliation pattern (e.g. "2+ affiliated 1-star facilities in chain requires investigation") | ⚠️ Buildable, not built | We store which chain a facility belongs to (`chain_name`), so we *can* query for chain-wide patterns — but this cross-facility logic doesn't exist in the scoring formula yet. It's new logic, not new data. |
| State/national benchmark comparisons (e.g. "2 stars vs. CA average of 3.51") | ⚠️ Buildable, not built | We don't store a benchmark number anywhere yet. We can either hardcode published CMS national averages or compute a live CA average across our own facility set — your call on which. |
| **Consumer Reputation** (Yelp/Google reviews) | ❌ Not available as a real finding | Turns out this likely isn't buildable as a data-driven Key Finding at all — see the pricing/terms-of-service research below. Most likely outcome is a plain link to the facility's Yelp/Google listing, not an analyzed finding. |
| **Specific deficiency detail** (e.g. "F725/F726/F727/F728," "infection control, accident prevention, respiratory care, pharmacy, dietary failures") | ❌ Not available | This level of detail comes from CMS Form 2567 — the official inspection report filed after every survey, which lists each violation by code and severity. We only have aggregate counts today (`recent_deficiency_count`, `infection_citation_count`), not the itemized deficiency data your sample cites. Ingesting and summarizing these reports is already on the roadmap as Phase 3 ("Inspection narrative layer") — it requires parsing PDFs and running them through an LLM, which is a real project on its own. |

### What CMS Form 2567 is, for context
It's the "Statement of Deficiencies and Plan of Correction" — the form a CMS or state surveyor fills out after inspecting a facility. Every violation gets a code (an "F-tag," e.g. F725 = insufficient nursing staff) and a severity grade, plus the facility's required corrective action. It's public data, but published as PDFs per facility rather than a clean spreadsheet like everything else we use — that's why it needs its own ingestion + summarization pipeline instead of just another CSV import.

---

## A note on Glassdoor specifically

Worth noting for context: Glassdoor reviews come from employees, not consumers — Yelp and Google reviews are written by families, residents, and visitors (the FTI's actual audience), while Glassdoor reviews are current/former staff rating the facility as a workplace. That distinction mattered because we were planning to keep it as its own separate, clearly-labeled Key Finding ("Staff Sentiment") rather than blend it into "Consumer Reputation" and let a family mistake employee complaints for visitor complaints.

That question turned out to be moot — see below. Glassdoor's public API access was shut down in 2024; it's now enterprise-only at undisclosed pricing, not available to us as an external developer. Ruled out entirely, not just deprioritized.

---

## Decision needed from you

Given the two categories above that aren't available yet (Consumer Reputation, deficiency-level detail), do you want:

- **(a)** Key Findings to launch now with just the four ready/buildable categories (staffing, penalties, ownership, chain pattern + benchmarks), and add Consumer Reputation once that feature ships — or
- **(b)** hold Key Findings until all categories from your sample are available, so the first version families see matches the sample doc exactly?

Given what we now know about Consumer Reputation (see below — it likely isn't buildable as a real finding at all under Yelp/Google's terms, at best it becomes a plain link), **(b) means waiting on something that may never arrive in the form your sample doc shows.** That's a stronger case for (a) than I had when I first wrote this.

---

## Consumer Reputation — why this isn't a simple API integration

Wanted to flag this before we start building, because "hook up Yelp/Google/Glassdoor" sounds like a quick integration and it isn't — for two separate reasons. The first is cost/terms of service, which we now have real answers on. The second is matching, which we didn't need to research further once the first problem turned out to be the bigger blocker.

### What I found on pricing and terms of service

**Yelp** — $7.99–$14.99 per 1,000 API calls depending on plan. At our volume (~1,161 facilities, monthly refresh), that's roughly **$9/month** — cheap, not a real cost concern. But the terms of service are a real problem: Yelp prohibits storing any of their content for more than 24 hours, and prohibits blending Yelp ratings with ratings from other sources — Yelp content has to stand alone, not get folded into a combined signal.

**Google Places** — $32 per 1,000 calls on the Text Search Pro tier, with 5,000 free calls/month. At our volume we'd stay entirely within the free tier — also not a cost concern. But Google's terms also prohibit storing Places API content (aside from the internal `place_id` reference), which rules out caching ratings for static display.

**Glassdoor** — ruled out entirely, see above.

### Why this actually kills the feature as we originally scoped it

The whole rest of this app is built around one pattern: pull data monthly, store it, display it statically until the next refresh — that's how the FTI recalculation, `facilities` table, and every Key Finding we've discussed so far works. **Neither Yelp nor Google will let us do that with their review data.** And even if we solved caching, Yelp separately forbids exactly what our original "Consumer Reputation" Key Finding was going to do — combine Yelp and Google signals into one blended statement like "reviews consistently praise the rehab team." That's not a matching problem or a cost problem, it's a hard no from Yelp's terms.

### What's actually still possible

1. **Link out only** — Don't fetch, store, or blend any review content ourselves. Show a plain link to the facility's Yelp page and a separate link to its Google listing — the same pattern already used for CMS Care Compare ("if you want to check it yourself, here's where"). This sidesteps every terms-of-service problem, since we're never storing or combining their content, and it costs nothing ongoing. The tradeoff: we lose the actual "Consumer Reputation — Strong" style judgment call from your sample doc, since we're not allowed to analyze/cache the rating data ourselves to make that call. It becomes a link, not a finding.
2. **Live-fetch per page view, shown separately (not recommended)** — Fetch each facility's rating in real time on every page load instead of caching it, and display Yelp and Google as two separate, unblended numbers to stay within Yelp's terms. This avoids the caching violation but changes our cost model from "~1,161 facilities × monthly" to "however many times a facility page is actually viewed" — a materially different and less predictable cost, plus it adds a third-party API call (and its latency/failure risk) into every real page load, which nothing else on the site currently does.
3. **Drop it** — accept that reliable Consumer Reputation isn't viable under these platforms' current terms and put the effort elsewhere.


### Matching is still a separate problem, whichever path you pick

Even a simple "link to their Yelp/Google page" still requires matching each of our 1,161 CA facilities to the correct listing on each platform — something we have no logic for today (the only lookup we have is ZIP code → lat/lng, a much simpler problem). Briefly, the tradeoff: **automatic matching** (search by name + address, take the top result) is free and scales to national rollout, but *will* occasionally link to the wrong business — a chain with nearby locations, a renamed facility, a shared strip-mall address — and a wrong link is a bad look for a product built on accuracy. **Manual confirmation** (someone verifies each listing before it goes live) guarantees correctness but is real labor (~2,300 listings across two platforms for CA alone) and isn't a one-time cost, since facilities open, close, and rename. A middle ground — auto-match with a confidence score, manual review only for low-confidence matches — is worth considering once we're closer to building this.

---

## Red Flags — keeping detail in the directory

One more, smaller item while we're on the topic of what we show directly vs. send you out to CMS for: the "Regulatory Flags" box on the facility page already shows some detail inline (penalty counts, total fines, SFF status) and links out to CMS Care Compare for anything more specific. There are two separate changes possible here, and they're not the same size:

**(a) Rewrite the link copy to sound more like frank., not like a government notice.** Right now it reads "View full enforcement history on CMS Care Compare →" on every box, which is accurate but flat. Something more like *"Want to check this yourself? Here's the full record on CMS Care Compare →"* matches how Frank actually talks — direct, and inviting the family to verify rather than just citing a source. This is a same-day copy change, no new data, no dependencies. **Let me know if you want this live now or want to see it in context first.**

**(b) Show more itemized detail in-directory before linking out at all** (e.g. the actual date and description of each penalty, not just the total count and dollar amount). This is **not a quick change** — it's blocked on the same gap we flagged earlier in this doc: we only store aggregate numbers (`total_penalty_count`, `total_fines_amount`), not itemized per-penalty or per-deficiency records. Getting itemized detail requires the same CMS Form 2567 ingestion pipeline that Key Findings' deficiency detail is already waiting on. Rather than treat this as a separate project, it should just be one more output of that same Phase 3 pipeline once it's built — not something we build twice.

