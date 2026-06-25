import type { Facility, FTIScore } from "@/types/facility"
import { AlertTriangle, Info } from "lucide-react"

interface RedFlagsProps {
  facility: Facility
  score: FTIScore | null
}

const CMS_CARE_COMPARE_URL = (ccn: string) =>
  `https://www.medicare.gov/care-compare/details/nursing-home/${ccn.padStart(6, "0")}`

export function RedFlags({ facility, score }: RedFlagsProps) {
  const flags: { text: string; detail?: string }[] = []
  const info: { text: string; detail?: string }[] = []

  if (score?.enforcement_flag)
    flags.push({
      text: "CMS Special Focus Facility (SFF)",
      detail: "This facility is under heightened federal oversight due to a pattern of serious deficiencies.",
    })
  if (facility.abuse_icon)
    flags.push({
      text: "CMS abuse icon on record",
      detail: "CMS has flagged a substantiated finding of abuse, neglect, or exploitation at this facility.",
    })
  if (facility.special_focus_status && !score?.enforcement_flag)
    flags.push({
      text: `CMS Special Focus: ${facility.special_focus_status}`,
    })
  if (facility.total_penalty_count > 0)
    flags.push({
      text: `${facility.total_penalty_count} CMS penalt${facility.total_penalty_count !== 1 ? "ies" : "y"} on record`,
      detail: facility.total_fines_amount > 0
        ? `Total fines: $${facility.total_fines_amount.toLocaleString()}. See CMS Care Compare for individual penalty descriptions and dates.`
        : "See CMS Care Compare for individual penalty descriptions and dates.",
    })

  if (facility.payment_denials > 0)
    info.push({
      text: `${facility.payment_denials} historical payment denial${facility.payment_denials !== 1 ? "s" : ""} on record`,
      detail: "CMS has denied Medicare/Medicaid payment at this facility at least once. This may reflect past enforcement actions that have since been resolved.",
    })

  if (flags.length === 0 && info.length === 0) return null

  return (
    <div className="space-y-3">
      {flags.length > 0 && (
        <div className="rounded-none border border-red-200 bg-red-50 p-4 space-y-2">
          <div className="flex items-center gap-2 text-red-800 font-semibold text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Regulatory Flags
          </div>
          <ul className="space-y-2">
            {flags.map((flag) => (
              <li key={flag.text} className="text-sm text-red-700 flex items-start gap-2">
                <span className="mt-1 shrink-0">·</span>
                <span>
                  <span className="font-medium">{flag.text}</span>
                  {flag.detail && (
                    <span className="block text-xs text-red-600 mt-0.5">{flag.detail}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <a
            href={CMS_CARE_COMPARE_URL(facility.ccn)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs text-red-700 underline underline-offset-2 hover:text-red-900 mt-1"
          >
            View full enforcement history on CMS Care Compare →
          </a>
        </div>
      )}

      {info.length > 0 && (
        <div className="rounded-none border border-border bg-muted/40 p-4 space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground font-semibold text-sm">
            <Info className="h-4 w-4 shrink-0" />
            Additional Context
          </div>
          <ul className="space-y-2">
            {info.map((item) => (
              <li key={item.text} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="mt-1 shrink-0">·</span>
                <span>
                  <span className="font-medium">{item.text}</span>
                  {item.detail && (
                    <span className="block text-xs mt-0.5">{item.detail}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <a
            href={CMS_CARE_COMPARE_URL(facility.ccn)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground mt-1"
          >
            View full enforcement history on CMS Care Compare →
          </a>
        </div>
      )}
    </div>
  )
}
