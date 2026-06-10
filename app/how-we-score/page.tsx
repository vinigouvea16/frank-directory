import { FTI_BANDS, FTI_FACTORS } from "@/lib/fti"
import { Separator } from "@/components/ui/separator"
import type { FTIBand } from "@/types/facility"

export const metadata = {
  title: "How We Score — frank.",
  description: "How the Frank Trust Index (FTI) is calculated from publicly available CMS data.",
}

export default function HowWeScorePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 space-y-10">
      <div className="space-y-3">
        <h1 className="font-heading text-3xl font-bold">How we score</h1>
        <p className="text-muted-foreground leading-relaxed">
          The Frank Trust Index (FTI) is a 0–100 composite score that rates every Medicare/Medicaid-certified
          nursing facility in California using publicly available CMS government data. No surveys, no
          self-reporting — only data the government already collects.
        </p>
      </div>

      <Separator />

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-semibold">Score bands</h2>
        <p className="text-sm text-muted-foreground">
          Facilities scoring Bronze or above are <strong>frank. credentialed</strong> — they meet a
          minimum threshold of regulatory standing, staffing quality, and operational track record.
        </p>
        <div className="space-y-2">
          {(Object.entries(FTI_BANDS) as [FTIBand, (typeof FTI_BANDS)[FTIBand]][]).map(([band, config]) => (
            <div key={band} className="flex items-center gap-3 text-sm">
              <span className={`${config.color} px-2.5 py-0.5 rounded text-xs font-semibold w-32 text-center`}>
                {config.label}
              </span>
              <span className="text-muted-foreground">
                {band === "Needs Attention"
                  ? "Below 45 — not frank. credentialed"
                  : `${config.min}–${config.max} points`}
              </span>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Bronze threshold (45–54) is provisional and subject to Board confirmation.
        </p>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-semibold">The six factors</h2>
        <div className="space-y-5">
          {FTI_FACTORS.map((factor) => (
            <div key={factor.key} className="space-y-1">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-sm">{factor.label}</h3>
                <span className="text-xs text-muted-foreground font-mono">max {factor.max} pts</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {FACTOR_DESCRIPTIONS[factor.key as keyof typeof FACTOR_DESCRIPTIONS]}
              </p>
              {factor.provisional && (
                <p className="text-xs text-muted-foreground italic">
                  Provisional — baseline value used until credentialing data is collected.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <Separator />

      <section className="space-y-3">
        <h2 className="font-heading text-xl font-semibold">Automatic declines</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          A facility receives a score of 0 and is marked Needs Attention if it has an active CMS
          payment suspension or an active OIG LEIE exclusion on any owner or entity. These are
          the most serious regulatory actions available and signal active government enforcement.
        </p>
      </section>

      <Separator />

      <section className="space-y-3">
        <h2 className="font-heading text-xl font-semibold">Data sources</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          All data is sourced from the CMS Nursing Home Care Compare dataset, updated monthly at{" "}
          <span className="font-mono text-xs">data.cms.gov</span>. frank. does not collect or use
          any self-reported data from facilities. Scores are recalculated each time CMS publishes a
          new data release.
        </p>
      </section>
    </main>
  )
}

const FACTOR_DESCRIPTIONS = {
  f1_tenure:
    "How long the facility has been operating under Medicare/Medicaid certification, adjusted for ownership changes and overall CMS star rating trend. Facilities with a long, stable track record score higher.",
  f2_regulatory:
    "The most heavily weighted factor. Measures penalty history, total fines, payment denials, and Special Focus status. A single active enforcement action can significantly reduce this score.",
  f3_references:
    "A proxy for quality of care using CMS quality measure data. Covers long-stay and short-stay quality indicators reported to CMS. Currently uses a provisional baseline.",
  f4_financial:
    "A proxy for financial transparency and stability. Currently uses a provisional baseline until direct financial disclosure data is available through the credentialing process.",
  f5_staffing:
    "Measures RN hours and nurse aide hours per resident per day against CMS benchmarks. Adequate staffing is one of the strongest predictors of resident outcomes.",
  f6_flags:
    "Deductions for CMS Special Focus designation and the CMS abuse icon. These are serious flags that indicate documented harm or systemic failure.",
}
