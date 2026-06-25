# frank. Beta — Status Update & Items for Ron
*June 25, 2026 · Prepared by Vinicius*

---

## Critical — needs your awareness before pitching

**1. F4 (Financial Transparency) is hardcoded at 7/15 for every facility.**

The real data needed for F4 — the Direct Care Ratio (how much of a facility's spending goes to hands-on care staff vs. overhead) — comes from **HCRIS**, a completely separate CMS dataset from the NH_ProviderInfo file we use for everything else. We haven't downloaded or imported it yet.

Until we do:
- The maximum achievable FTI score is **82 pts**
- The official Platinum threshold (90+) is unreachable with current data
- The beta Platinum threshold of 81+ exists specifically to work around this gap

HCRIS is a separate import project — different file, different schema, requires a CCN-join into the database. Worth discussing as a priority for Phase 3.

---

**2. Three of the six FTI factors are provisional baselines, not real scores.**

| Factor | Status | Why |
|--------|--------|-----|
| F1 — Tenure | ✅ Real score | From NH_ProviderInfo |
| F2 — Regulatory Standing | ✅ Real score | From NH_ProviderInfo |
| F3 — Care Quality | ⚠️ Provisional | Using CMS star rating as proxy; upgrades to reference interviews when credentialing is built |
| F4 — Financial Transparency | ⚠️ Provisional | Hardcoded at 7/15 until HCRIS imported |
| F5 — CMS Filing Recency | ✅ Real score | From NH_ProviderInfo |
| F6 — Requalification History | ⚠️ Provisional | 10/10 for all facilities at baseline; adjusts after first credentialing cycle |

In practice, the FTI is a **3-factor score right now** (F1, F2, F5). Good context to have when pitching the formula to Platinum operators.

---

## Items needing your decision

**3. Advisory Council** — this phrase appeared on the Platinum scorecard ("Advisory Council eligible"). It was removed because it isn't defined anywhere. What is it, who's eligible, and what does membership involve? We need a definition before it goes back on the scorecard.

**4. Legal entity formation** — the disclaimer and trademark language on the live site reference "frank." as a legal entity. Publishing those without an LLC or corporation means personal liability exposure for you directly. Is formation underway? This is flagged as a precondition for go-live.

**5. View counter** — the scorecard shows "{X} families viewed this profile this month" but it counts all visitors, including internal testing. During beta with low traffic, an operator being pitched might see a count of 1–3 where most of those views were us testing. Suggestion: hide the counter below a minimum threshold (e.g. 10 views) so it only appears when it's a meaningful signal. Your call.

**6. Exclusion rate** — still TBD with the Board. Does frank. show all facilities regardless of score, or hide those below a certain threshold?

---

## Scope note — Phase 3 work delivered in Phase 2

During Phase 2 development, three items were built that fall outside the signed proposal scope and inside the Phase 3 monetization roadmap:

1. **ClaimBanner + founding member CTA** — the "Claim this profile" flow on every facility page, which captures operator contacts and drives the Verified Badge ($199/mo) pipeline
2. **Founding Member section** — the frontend CTA section linking to early access
3. **whatsfrank.com/book — Care Navigator page** — the product page for the $27.99 family guide

**On the "2 rounds of revision" clause:**

A revision is a change to something already delivered — resizing a UI element, fixing a bug, adjusting copy, tweaking a layout. The proposal Terms are explicit: *"The addition of changes outside the agreed scope will be quoted separately before implementation."*

The ClaimBanner, founding member CTA, and Care Navigator page are net-new features — not adjustments to existing scope. They each involved design decisions, new components, new API routes, and deployment.

**Recommended framing:** These are Phase 3 features delivered early during Phase 2 as a courtesy — not Phase 2 revisions. They should count toward Phase 3 hours rather than be absorbed into the 2-revision allowance. Ron gets the benefit of having them earlier than planned; they just need to be invoiced properly against Phase 3 rather than written off.

---

## Changes made to the scorecard this session (FYI)

- Badge label changed from "frank. credentialed facility" → **"frank. Platinum"** (no facility has been credentialed yet — credentialing requires human verification that isn't built)
- "Advisory Council eligible" removed from Platinum band description (undefined)
- F3 renamed from "Human-Verified References" → **"Care Quality"** (honest about what it measures now)
- F5 renamed from "Engagement Recency" → **"CMS Filing Recency"** (clarifies it measures CMS data recency, not engagement with frank.)
- F6 marked provisional (10/10 for everyone at baseline)
- ClaimBanner on Platinum scorecard now reads: *"Ready to respond to your score? Claim your profile and a frank. advisor will follow up within 2 business days."*
- Care Navigator CTA updated to point to whatsfrank.com/book with accurate copy
- Frank's Assessment placeholder updated — no timeline promise, positions Platinum as "first in line"
