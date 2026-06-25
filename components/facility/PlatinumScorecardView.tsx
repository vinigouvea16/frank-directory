import type { Facility, FTIScore } from "@/types/facility"
import { FTI_FACTORS, FTI_BANDS, BETA_PLATINUM_THRESHOLD } from "@/lib/fti"
import { ViewCounter } from "./ViewCounter"
import { ClaimBanner } from "./ClaimBanner"
import { CareNavigatorCTA } from "./CareNavigatorCTA"

interface PlatinumScorecardViewProps {
  facility: Facility
  score: FTIScore
  zipOrigin?: string
}

const BAND_HEX: Record<string, string> = {
  Platinum: "#334155",
  Gold:     "#B8960C",
  Silver:   "#64748B",
  "Needs Attention": "#DC2626",
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-semibold tracking-[0.18em] uppercase text-muted-foreground ${className ?? ""}`}>
      {children}
    </p>
  )
}

function barColor(pct: number) {
  if (pct >= 75) return "#334155"
  if (pct >= 50) return "#ca8a04"
  return "#dc2626"
}

const SCORE_BANDS = [
  { name: "Platinum", range: "81 – 100 (beta)", description: "Distinguished listing. First in line for full frank. credentialing and Frank's Take.", hex: BAND_HEX["Platinum"] },
  { name: "Gold",     range: "75 – 89",          description: "Full directory listing. Matching priority.",                           hex: BAND_HEX["Gold"] },
  { name: "Silver",   range: "55 – 74",          description: "Strong public record. Directory listing.",                            hex: BAND_HEX["Silver"] },
  { name: "Needs Attention", range: "Below 55",  description: "Significant issues visible to families.",                            hex: BAND_HEX["Needs Attention"] },
]

const FACTOR_DESCRIPTIONS: Record<string, string> = {
  f1_tenure:     "Verified years of active operation in senior care under current ownership.",
  f2_regulatory: "CMS compliance history, active enforcement status, and civil monetary penalties.",
  f3_references: "Currently scored from CMS quality measure star rating. Upgraded to direct reference interviews during frank. credentialing.",
  f4_financial:  "Direct care ratio and ownership transparency. Provisional pending HCRIS cost report import.",
  f5_staffing:   "How current the facility's CMS certifications, survey filings, and Medicare/Medicaid billing are.",
  f6_flags:      "Requalification consistency within the frank. network. Full credit awarded at baseline for all non-credentialed facilities.",
}

export function PlatinumScorecardView({ facility, score, zipOrigin }: PlatinumScorecardViewProps) {
  const band = score.beta_fti_band ?? "Platinum"
  const bandHex = BAND_HEX[band] ?? BAND_HEX["Platinum"]
  const totalScore = score.fti_score != null ? Math.round(score.fti_score) : null

  return (
    <div className="bg-background min-h-screen">
      <main className="mx-auto max-w-5xl w-full px-4 md:py-10 py-4 pt-8 space-y-8 md:space-y-10">

        {/* ── Header ───────────────────────────────────────────────────────── */}
        <div className="md:border-b md:border-border pb-0 md:pb-4 flex flex-col-reverse md:flex-row items-center justify-between gap-4">
          <p className="text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground">
            Frank Trust Index™ · Facility Scorecard
          </p>
          <div className="text-right shrink-0">
            <span
              className="inline-block text-xs md:text-[10px] font-semibold tracking-[0.2em] uppercase px-2 py-0.5"
              style={{ backgroundColor: bandHex + "22", color: bandHex, border: `1px solid ${bandHex}55` }}
            >
              frank. Platinum
            </span>
            <p className="text-[10px] text-muted-foreground mt-1 tracking-wide">
              Beta · Public Data Review
            </p>
          </div>
        </div>

        {/* ── Facility block ───────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-start gap-6 sm:gap-8">

          {/* Score circle — top on mobile, right on desktop */}
          <div className="flex justify-center sm:hidden items-center gap-5">
            <div
              className="w-28 h-28 rounded-full flex flex-col items-center justify-center"
              style={{ border: `3px solid ${bandHex}`, boxShadow: `0 0 0 6px ${bandHex}18` }}
            >
             <span className="font-display text-3xl font-bold leading-none">{totalScore ?? "—"}</span>
              <span className="text-xs text-muted-foreground mt-0.5">/ 100</span>
            </div>
            <div>
              <Label>Band Designation</Label>
              <p className="font-heading font-bold text-sm mt-0.5" style={{ color: bandHex }}>
                frank. {band}
              </p>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-4">
            <Label className="text-center md:text-left tracking-widest md:tracking-[0.2em]">Scored Facility · Skilled Nursing / Long-Term Care</Label>
            <div>
              <h1 className="font-display font-bold text-3xl sm:text-5xl leading-tight tracking-tight">
                {facility.facility_name}
              </h1>
              <p className="text-muted-foreground mt-2 text-xs md:text-sm">
                {facility.address} · {facility.city}, {facility.state} {facility.zip}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-3 pt-1">
              {facility.years_in_operation != null && (
                <div>
                  <Label>Years in Operation</Label>
                  <p className="font-semibold mt-0.5">{facility.years_in_operation} yrs</p>
                </div>
              )}
              {facility.ownership_type && (
                <div>
                  <Label>Ownership</Label>
                  <p className="font-semibold mt-0.5 text-sm leading-snug">{facility.ownership_type}</p>
                </div>
              )}
              {facility.number_of_certified_beds != null && (
                <div>
                  <Label>Certified Beds</Label>
                  <p className="font-semibold mt-0.5">{facility.number_of_certified_beds}</p>
                </div>
              )}
              {facility.cms_overall_rating != null && (
                <div>
                  <Label>CMS Overall Rating</Label>
                  <p className="font-semibold mt-0.5">{facility.cms_overall_rating} / 5 ★</p>
                </div>
              )}
            </div>
          </div>

          {/* Score circle — desktop only */}
          <div className="hidden sm:flex shrink-0 flex-col items-center gap-3">
            <div
              className="w-28 h-28 rounded-full flex flex-col items-center justify-center"
              style={{ border: `3px solid ${bandHex}`, boxShadow: `0 0 0 6px ${bandHex}18` }}
            >
              <span className="font-display text-5xl font-bold leading-none">{totalScore ?? "—"}</span>
              <span className="text-xs text-muted-foreground mt-0.5">/ 100</span>
            </div>
            <div className="text-center">
              <Label>Band Designation</Label>
              <p className="font-heading font-bold text-sm mt-0.5" style={{ color: bandHex }}>
                frank. {band}
              </p>
            </div>
          </div>
        </div>

        {/* ── Credentialing explainer ──────────────────────────────────────── */}
        <div
          className="px-5 py-5 border space-y-3"
          style={{ borderLeftWidth: "3px", borderLeftColor: bandHex, backgroundColor: bandHex + "08" }}
        >
          <div className="flex items-center gap-2">
            <span style={{ color: bandHex }}>◆</span>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase" style={{ color: bandHex }}>
              What it means to be frank. Platinum
            </p>
          </div>
          <p className="text-sm leading-relaxed text-foreground">
            A frank. Platinum facility ranks among the highest-scoring facilities in the directory — evaluated against the Frank Trust Index™, a six-factor scoring model built on CMS public data, regulatory history, quality measures, financial transparency, and engagement recency. Platinum facilities are the first in line for full human verification through frank.&apos;s reference interview and vetting process.
          </p>
          <p className="text-sm leading-relaxed text-foreground">
            During the beta period, Platinum designation is awarded to facilities scoring 81 or above on the public baseline assessment. Full frank. credentialing — including direct reference calls, a structured vetting interview, and financial transparency review — will be completed as frank.&apos;s verification team processes each facility.
          </p>
        </div>

        <ViewCounter ccn={facility.ccn} zipOrigin={zipOrigin} />

        {/* ── FTI Factor Breakdown ─────────────────────────────────────────── */}
        <div className="space-y-0">
          <div className="pb-3">
            <Label>Frank Trust Index™ · Factor Breakdown</Label>
          </div>

          <div className="hidden sm:grid grid-cols-[1fr_64px_180px_72px] gap-4 py-2 border-b border-border">
            <Label>Factor</Label>
            <Label>Max</Label>
            <Label>Score Distribution</Label>
            <Label className="text-right">Score</Label>
          </div>

          {FTI_FACTORS.map((factor) => {
            const value = score[factor.key as keyof FTIScore] as number | null
            const pct = value != null ? (value / factor.max) * 100 : 0
            const color = barColor(pct)

            return (
              <div
                key={factor.key}
                className="grid sm:grid-cols-[1fr_64px_180px_72px] gap-4 py-5 border-b border-border"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold md:text-sm text-base">{factor.label}</p>
                    {factor.provisional && (
                      <span className="text-[10px] tracking-widest uppercase text-muted-foreground border border-border px-1.5 py-0.5">
                        provisional
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {FACTOR_DESCRIPTIONS[factor.key]}
                  </p>
                </div>

                <div className="flex sm:block items-center gap-2">
                  <span className="sm:hidden text-sm text-muted-foreground w-24 shrink-0">Max</span>
                  <p className="text-sm mt-1 text-muted-foreground whitespace-nowrap">{factor.max} pts</p>
                </div>

                <div className="flex sm:block items-center gap-2">
                  <span className="sm:hidden text-sm text-muted-foreground w-24 shrink-0">Distribution</span>
                  <div className="flex items-center gap-2 flex-1 mt-2">
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-8 text-right shrink-0">
                      {Math.round(pct)}%
                    </span>
                  </div>
                </div>

                <div className="flex sm:block items-center gap-2">
                  <span className="sm:hidden text-sm text-muted-foreground w-24 shrink-0">Score</span>
                  <div className="sm:text-right -mt-1 flex md:flex-col">
                    <span className="font-display text-3xl font-bold leading-none -mt-2 lg:mt-0">
                      {value != null ? value : "—"}
                    </span>
                    <span className="text-sm text-muted-foreground ml-1">/ {factor.max}</span>
                  </div>
                </div>
              </div>
            )
          })}

          <div className="flex items-center justify-between pt-5">
            <Label>Frank Trust Index™ — Total</Label>
            <div className="flex items-end gap-1">
              <span className="font-display text-5xl font-bold leading-none">{totalScore ?? "—"}</span>
              <span className="text-lg text-muted-foreground mb-0.5">/ 100</span>
            </div>
          </div>
        </div>

        {/* ── Score Band Context ───────────────────────────────────────────── */}
        <div className="space-y-4">
          <Label>Score Band Context</Label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SCORE_BANDS.map((sb) => {
              const isCurrent = sb.name === band
              const totalPts = FTI_BANDS[sb.name as keyof typeof FTI_BANDS]?.max ?? 100
              const officialMin = FTI_BANDS[sb.name as keyof typeof FTI_BANDS]?.min ?? 0
              const minPts = sb.name === "Platinum" ? BETA_PLATINUM_THRESHOLD : officialMin
              const bandPct = totalScore != null && isCurrent
                ? Math.min(Math.max(Math.round(((totalScore - minPts) / (totalPts - minPts)) * 100), 0), 100)
                : null

              return (
                <div
                  key={sb.name}
                  className="border p-3 space-y-2"
                  style={
                    isCurrent
                      ? { borderColor: sb.hex, borderWidth: "2px", backgroundColor: sb.hex + "0C" }
                      : { borderColor: "var(--border)" }
                  }
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[10px] tracking-[0.12em] text-muted-foreground">{sb.range}</p>
                    {isCurrent && (
                      <span className="text-[8px] tracking-widest uppercase text-muted-foreground">← now</span>
                    )}
                  </div>
                  <p className="font-heading font-bold text-sm" style={{ color: isCurrent ? sb.hex : undefined }}>
                    {sb.name}
                  </p>
                  {isCurrent && bandPct != null && (
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.min(bandPct, 100)}%`, backgroundColor: sb.hex }}
                      />
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground leading-snug">{sb.description}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Frank's Assessment (placeholder) ────────────────────────────── */}
        <div className="bg-foreground text-background md:px-8 px-4 md:py-7 py-6 space-y-5">
          <p className="text-[10px] font-semibold tracking-[0.18em] uppercase" style={{ color: bandHex }}>
            Frank.&apos;s Assessment
          </p>
          <p className="font-heading italic md:text-lg leading-relaxed opacity-60">
            Frank.&apos;s take on this facility is being prepared. Platinum-ranked facilities are first in line for a full frank. assessment — a plain-English review written in frank.&apos;s voice, based on the verification team&apos;s reference calls and the complete FTI data picture.
          </p>
          <p className="text-[10px] tracking-[0.18em] uppercase opacity-50">
            frank. Beta · Public Data Review · Assessment Pending Verification
          </p>
        </div>

        {/* ── Care Navigator ──────────────────────────────────────────────── */}
        <CareNavigatorCTA />

        {/* ── Claim + Footer ───────────────────────────────────────────────── */}
        <ClaimBanner ccn={facility.ccn} facilityName={facility.facility_name} pitch />

        <div className="border-t border-border pt-6 flex sm:flex-row items-start sm:items-center gap-4">
          <p className="font-heading font-bold text-xl shrink-0 opacity-50">frank.</p>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            This scorecard is based on publicly available CMS data. Platinum designation during the beta period reflects
            a high public baseline score. Full frank. credentialing — including reference calls and a structured vetting
            interview — will be completed before final certification. The Frank Trust Index™ is proprietary intellectual
            property of frank. · whatsfrank.com · © 2026 frank. All rights reserved.
          </p>
        </div>

      </main>
    </div>
  )
}
