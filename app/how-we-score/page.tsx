import { FTI_BANDS, FTI_FACTORS, FTI_FACTOR_DESCRIPTIONS } from "@/lib/fti"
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
          A facility&apos;s band reflects its Frank Trust Index score alone — it is not the same as being{" "}
          <strong>frank. credentialed</strong>. Credentialing is a separate human verification process
          (reference interviews and financial review) that any facility can complete regardless of band.
        </p>
        <div className="space-y-2">
          {(Object.entries(FTI_BANDS) as [FTIBand, (typeof FTI_BANDS)[FTIBand]][]).map(([band, config]) => (
            <div key={band} className="flex items-center gap-3 text-sm">
              <span className={`${config.color} px-2.5 py-0.5 rounded text-xs font-semibold w-32 text-center`}>
                {config.label}
              </span>
              <span className="text-muted-foreground">{`${config.min}–${config.max} points`}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          These thresholds are targets, not yet Board-confirmed. Final values depend on the HCRIS
          import and full formula review.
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
                {FTI_FACTOR_DESCRIPTIONS[factor.key]}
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
          A facility receives a score of 0 across all six factors and is marked Needs Attention if
          CMS designates it a <strong>Special Focus Facility (SFF)</strong> — CMS&apos;s designation for
          facilities with a documented pattern of serious deficiencies. This is currently the only
          automatic-decline trigger. Historical payment denials do not trigger it; they are shown
          as informational context on the facility page instead.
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
