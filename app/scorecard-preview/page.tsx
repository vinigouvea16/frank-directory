// Static visual preview of the FTI Scorecard layout.
// All facility data lives in SCORECARD below — swap for dynamic DB props later.

const GOLD = "#B8960C"

const BAND_HEX: Record<string, string> = {
  Platinum: "#334155",
  Gold: GOLD,
  Silver: "#64748B",
  "Under Review": "#DC2626",
}

const SCORECARD = {
  issuedDate: "March 2026",
  version: "1.0",

  facility: {
    ccn: "075117",
    name: "The Nathaniel Witherell",
    type: "Skilled Nursing / Long-Term Care",
    address: "70 Parsonage Road",
    city: "Greenwich",
    state: "CT",
    zip: "06830",
    established: 1903,
    ownership: "Town of Greenwich (Non-Profit)",
    beds: 202,
    certifications: "Both Certified",
  },

  score: 83,
  band: "Gold",
  bandRange: "75 – 89",

  // AI-generated text — placeholder until Ron confirms + AI phase
  bandDescription:
    "frank. Credentialed Member — Gold Band (75–89). Full directory listing with verified badge. Priority in the confidential matching queue. A score of 83 reflects a facility of strong institutional standing, meaningful community tenure, and verified quality signals — with clear, documented pathways for continued improvement.",

  factors: [
    {
      name: "Sector Tenure",
      description: "Verified years of active operation in senior care specifically.",
      finding: "Operating continuously since 1903 — 120+ verified years.",
      max: 20,
      score: 20,
      pct: 100,
    },
    {
      name: "Regulatory Standing",
      description: "CMS compliance history, active enforcement status, litigation record.",
      finding:
        'Historical 5-star; COVID-era citations resolved; currently 4-star / "As Expected." One sourced abuse flag requires direct verification.',
      max: 25,
      score: 17,
      pct: 68,
    },
    {
      name: "Peer Endorsements",
      description: "Quality-weighted endorsements from verified sources and peer institutions.",
      finding:
        "U.S. News Top 8% nationally, consecutive years; CT Top Nursing Home; extensive family testimonials with specific, credible detail.",
      max: 20,
      score: 17,
      pct: 85,
    },
    {
      name: "Client / Operator Diversity",
      description: "Breadth of verified care relationships across distinct populations and programs.",
      finding:
        "Single facility; however, serves short-term rehab, long-term care, and memory care across a multi-county catchment area.",
      max: 15,
      score: 9,
      pct: 60,
    },
    {
      name: "Engagement Recency",
      description: "Confirmed active operation and engagement in senior care within past 6 months.",
      finding:
        "Verified 24/7 operation (Yelp, Nov 2025); published content through Aug 2024; active admission intake confirmed.",
      max: 10,
      score: 10,
      pct: 100,
    },
    {
      name: "Requalification History",
      description: "Consistency of annual requalification and timely responses.",
      finding: "Beta assessment — provisional full credit awarded. First requalification cycle due March 2027.",
      max: 10,
      score: 10,
      pct: null, // PRV — provisional, no bar
    },
  ],

  scoreBands: [
    {
      range: "90 – 100",
      name: "Platinum",
      description: "Distinguished Member. Advisory Council eligible.",
      current: false,
    },
    {
      range: "75 – 89",
      name: "Gold",
      description: "Credentialed Member. Full directory. Matching priority.",
      current: true,
    },
    {
      range: "60 – 74",
      name: "Silver",
      description: "Provisional Member. Directory listing only.",
      current: false,
    },
    {
      range: "Below 60",
      name: "Under Review",
      description: "90-day improvement window. Council oversight.",
      current: false,
    },
  ],

  verificationNotes: [
    {
      source: "CMS Care Compare · Provider ID 075117",
      text: "Medicare and Medicaid certified. Active licensure confirmed. No current enforcement actions or civil monetary penalties identified in public database.",
    },
    {
      source: "U.S. News & World Report · 2025",
      text: 'Ranked among top 8% of U.S. skilled nursing facilities. Consecutive "Best Nursing Home" designation in both long-term care and short-term rehabilitation categories.',
    },
    {
      source: "Staffing Record · Public Data",
      text: "Annual nursing staff turnover: 7% vs. national average of 46% (AARP). Staff-to-resident ratio exceeds Connecticut statutory minimum. Multiple nurses with 10–30 year tenure confirmed.",
    },
    {
      source: "Ownership & Governance",
      text: "Owned and operated by the Town of Greenwich since 1903. Non-profit structure. Only municipally-owned nursing home in Connecticut. No related-party financial structures identified.",
    },
    {
      source: "Inspection History · COVID-Era Flag",
      text: "2020–2021: Rating declined from 5-star to 3-star. Citations included PPE fit-testing deficiencies and delayed GI outbreak reporting. HDG consulting engaged; ratings subsequently recovered. Patterns resolved per public record — trend is positive.",
    },
    {
      source: "Nursing Home Database · Nov 2024 Dataset",
      text: "One third-party source flagged a possible abuse notation for this facility ID. This requires direct verification against the CMS Abuse Indicator dataset before final scoring. Score held at 17/25 pending direct confirmation.",
    },
  ],

  pendingItems: [
    {
      label: "Reference Calls · Pending",
      text: "Beta assessment conducted using public data only. Full frank. credentialing requires 2 direct reference calls per protocol. Peer endorsement score will be recalibrated upon reference call completion.",
    },
    {
      label: "Vetting Interview · Pending",
      text: "45-minute structured vetting interview with facility leadership not yet conducted. This is required for full FTI score certification. Current score is provisional pending this step.",
    },
  ],

  // AI-generated text — placeholder until AI phase
  franksAssessment:
    "The Nathaniel Witherell is the kind of facility frank. was built to surface. Its 120-year tenure under consistent municipal ownership, a staff turnover rate six times below the national average, and consecutive top-national rankings tell a story of institutional stability that is genuinely rare in senior care. The COVID-era inspection dip is documented, contextualized, and — by every available public signal — resolved. The single unverified abuse flag in a third-party dataset is exactly the kind of thing a real credentialing process must investigate directly before finalizing. A family searching for care deserves to know the difference between a resolved deficiency and an ongoing one. This assessment cannot yet answer that — but frank. can, and will, before this score is final.",
}

// ─── Label component used throughout ─────────────────────────────────────────

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-semibold tracking-[0.18em] uppercase text-muted-foreground ${className ?? ""}`}>
      {children}
    </p>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ScorecardPreviewPage() {
  const { facility, score, band, bandRange, bandDescription, factors, scoreBands, verificationNotes, pendingItems, franksAssessment, issuedDate, version } =
    SCORECARD
  const bandHex = BAND_HEX[band] ?? GOLD

  return (
    <div className="bg-background min-h-screen">
      <main className="mx-auto max-w-5xl w-full px-4 py-10 space-y-10">

        {/* ── Page header ──────────────────────────────────────────────────── */}
        <div className="border-b border-border pb-4 flex items-start justify-between gap-4">
          <div>
            <p className="font-heading font-bold text-2xl leading-none opacity-25">frank.</p>
            <p className="md:text-xs text-[10px] tracking-[0.2em] uppercase text-muted-foreground mt-1">
              Frank Trust Index™ · Facility Scorecard
            </p>
          </div>
          <div className="text-right shrink-0">
            <span
              className="inline-block text-[10px] font-semibold tracking-[0.2em] uppercase px-2 py-0.5"
              style={{ backgroundColor: bandHex + "22", color: bandHex, border: `1px solid ${bandHex}55` }}
            >
              Beta Assessment
            </span>
            <p className="text-[10px]  text-muted-foreground mt-1 tracking-wide">
              Issued {issuedDate} · Version {version}
            </p>
          </div>
        </div>

        {/* ── Facility block ───────────────────────────────────────────────── */}
        <div className="flex items-start gap-8">

          {/* Left: name + meta */}
          <div className="flex-1 min-w-0 space-y-4">
            <Label>Scored Facility · {facility.type}</Label>

            <div>
              <h1 className="font-display font-bold text-4xl sm:text-5xl leading-tight tracking-tight">
                {facility.name}
              </h1>
              <p className="text-muted-foreground mt-2 text-xs md:text-sm">
                {facility.address} · {facility.city}, {facility.state} {facility.zip}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-x-6 gap-y-3 pt-1">
              <div>
                <Label>Established</Label>
                <p className="font-semibold mt-0.5">{facility.established}</p>
              </div>
              <div>
                <Label>Ownership</Label>
                <p className="font-semibold mt-0.5 text-sm leading-snug">{facility.ownership}</p>
              </div>
              <div>
                <Label>Beds</Label>
                <p className="font-semibold mt-0.5">{facility.beds}</p>
              </div>
              <div>
                <Label>Medicare / Medicaid</Label>
                <p className="font-semibold mt-0.5 text-sm">{facility.certifications}</p>
              </div>
            </div>
          </div>

          {/* Right: score + band */}
          <div className="shrink-0 flex flex-col items-center gap-3">
            <div
              className="w-28 h-28 rounded-full flex flex-col items-center justify-center"
              style={{
                border: `3px solid ${bandHex}`,
                boxShadow: `0 0 0 6px ${bandHex}18`,
              }}
            >
              <span className="font-display text-5xl font-bold leading-none" >
                {score}
              </span>
              <span className="text-xs text-muted-foreground mt-0.5">/ 100</span>
            </div>

            <div className="text-center">
              <Label>Band Designation</Label>
              <p className="font-heading font-bold text-sm mt-0.5" style={{ color: bandHex }}>
                frank. {band} Member
              </p>
            </div>
          </div>
        </div>

        {/* ── Band designation box ─────────────────────────────────────────── */}
        <div
          className="flex gap-4 px-5 py-4 border border-border"
          style={{ borderLeftWidth: "3px", borderLeftColor: bandHex, backgroundColor: bandHex + "08" }}
        >
          <span className="text-lg mt-0.5 shrink-0" style={{ color: bandHex }}>◆</span>
          <p className="text-sm leading-relaxed text-foreground">
            {bandDescription}
          </p>
        </div>

        {/* ── FTI Factor Breakdown ─────────────────────────────────────────── */}
        <div className="space-y-0">
          <div className="pb-3">
            <Label className="">Frank Trust Index™ · Factor Breakdown</Label>
          </div>

          {/* Column headers */}
          <div className="hidden sm:grid grid-cols-[1fr_64px_180px_72px] gap-4 py-2 border-b border-border">
            <Label>Factor</Label>
            <Label>Max</Label>
            <Label>Score Distribution</Label>
            <Label className="text-right">Score</Label>
          </div>

          {factors.map((factor) => (
            <div
              key={factor.name}
              className="grid sm:grid-cols-[1fr_64px_180px_72px] gap-4 py-5 border-b border-border"
            >
              {/* Factor name + description + finding */}
              <div className="space-y-1 min-w-0">
                <p className="font-semibold text-sm md:text-base">{factor.name}</p>
                <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">{factor.description}</p>
                <p className="text-xs md:text-sm text-foreground leading-relaxed">{factor.finding}</p>
              </div>

              {/* Max */}
              <div className="flex sm:block items-center gap-2">
                <span className="sm:hidden text-xs text-muted-foreground w-24 shrink-0">Max</span>
                <p className="text-sm mt-1 text-muted-foreground whitespace-nowrap">{factor.max} pts</p>
              </div>

              {/* Distribution bar */}
              <div className="flex sm:block items-center gap-2">
                <span className="sm:hidden text-xs text-muted-foreground w-24 shrink-0">Distribution</span>
                <div className="flex items-center gap-2 flex-1 mt-2">
                  <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                    {factor.pct != null ? (
                      <div
                        className="h-full rounded-full bg-foreground"
                        style={{ width: `${factor.pct}%` }}
                      />
                    ) : null}
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-right shrink-0">
                    {factor.pct != null ? `${factor.pct}%` : "PRV"}
                  </span>
                </div>
              </div>

              {/* Score */}
              <div className="flex sm:block items-center gap-2">
                <span className="sm:hidden text-xs text-muted-foreground w-24 shrink-0">Score</span>
                <div className="sm:text-right -mt-1 flex md:flex-col">
                  <span className="font-display text-3xl font-bold leading-none -mt-2 lg:mt-0">{factor.score}</span>
                  <span className="text-sm text-muted-foreground ml-1">/ {factor.max}</span>
                </div>
              </div>
            </div>
          ))}

          {/* Total */}
          <div className="flex items-center justify-between pt-5">
            <Label>Frank Trust Index™ — Total</Label>
            <div className="flex items-end gap-1">
              <span className="font-display text-5xl font-bold leading-none">{score}</span>
              <span className="text-lg text-muted-foreground mb-0.5">/ 100</span>
            </div>
          </div>
        </div>

        {/* ── Score Band Context ───────────────────────────────────────────── */}
        <div className="space-y-4">
          <Label>Score Band Context</Label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {scoreBands.map((sb) => {
              const hex = BAND_HEX[sb.name] ?? "#94A3B8"
              return (
                <div
                  key={sb.name}
                  className="border p-3 space-y-1"
                  style={
                    sb.current
                      ? { borderColor: hex, borderWidth: "2px", backgroundColor: hex + "0C" }
                      : { borderColor: "var(--border)" }
                  }
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[10px] tracking-[0.12em] text-muted-foreground">{sb.range}</p>
                    {sb.current && (
                      <span className="text-[8px] tracking-widest uppercase text-muted-foreground">← now</span>
                    )}
                  </div>
                  <p className="font-heading font-bold text-sm" style={{ color: sb.current ? hex : undefined }}>
                    {sb.name}
                  </p>
                  <p className="text-xs text-muted-foreground  leading-snug">{sb.description}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Verification Notes ───────────────────────────────────────────── */}
        <div className="space-y-4">
          <Label>Verification Notes · Sources Consulted</Label>
          <div className="grid sm:grid-cols-2 gap-4">
            {verificationNotes.map((note) => (
              <div
                key={note.source}
                className="border-l-2 pl-4 py-1 space-y-1"
                style={{ borderLeftColor: "var(--border)" }}
              >
                <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
                  {note.source}
                </p>
                <p className="text-sm leading-relaxed">{note.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Pending Items ────────────────────────────────────────────────── */}
        <div className="grid sm:grid-cols-2 gap-4">
          {pendingItems.map((item) => (
            <div
              key={item.label}
              className="border-l-2 pl-4 py-1 space-y-1"
              style={{ borderLeftColor: "oklch(0.711 0.019 323.02)" }}
            >
              <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
                {item.label}
              </p>
              <p className="text-sm leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>

        {/* ── Frank's Assessment ───────────────────────────────────────────── */}
        <div className="bg-foreground text-background md:px-8 px-4 md:py-7 py-6 space-y-5">
          <p
            className="text-[10px] font-semibold tracking-[0.18em] uppercase"
            style={{ color: bandHex }}
          >
            Frank.&apos;s Assessment
          </p>
          <p className="font-heading italic md:text-lg leading-relaxed">{franksAssessment}</p>
          <p className="text-[10px] tracking-[0.18em] uppercase opacity-50">
            frank. Beta Assessment · Public Data Review · Pending: Reference Calls, Vetting Interview, CMS Abuse Indicator Verification
          </p>
        </div>

        {/* ── Footer ───────────────────────────────────────────────────────── */}
        <div className="border-t border-border pt-6 flex sm:flex-row items-start sm:items-center gap-4">
          <p className="font-heading font-bold text-xl shrink-0 opacity-50">frank.</p>
          <p className="text-[11px] text-muted-foreground leading-relaxed text-left sm:text-left">
            This is a beta assessment conducted using publicly available data only. It does not constitute a final
            frank. credential. Full credentialing requires completion of the reference call protocol and structured
            vetting interview. The Frank Trust Index™ is proprietary intellectual property of frank. · whatsfrank.com ·
            © 2026 frank. All rights reserved.
          </p>
        </div>

      </main>
    </div>
  )
}
