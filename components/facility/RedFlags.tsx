import type { Facility, FTIScore } from "@/types/facility"
import { AlertTriangle } from "lucide-react"

interface RedFlagsProps {
  facility: Facility
  score: FTIScore | null
}

export function RedFlags({ facility, score }: RedFlagsProps) {
  const flags: string[] = []

  if (score?.enforcement_flag) flags.push("Active enforcement action — CMS payment suspension or OIG exclusion on record")
  if (facility.abuse_icon) flags.push("CMS abuse icon — facility has a substantiated abuse finding")
  if (facility.special_focus_status) flags.push(`CMS Special Focus: ${facility.special_focus_status}`)
  if (facility.total_penalty_count > 0)
    flags.push(`${facility.total_penalty_count} CMS penalt${facility.total_penalty_count !== 1 ? "ies" : "y"} on record`)
  if (facility.total_fines_amount > 0)
    flags.push(`$${facility.total_fines_amount.toLocaleString()} in CMS fines`)

  if (flags.length === 0) return null

  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-2">
      <div className="flex items-center gap-2 text-red-800 font-semibold text-sm">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        Regulatory Flags
      </div>
      <ul className="space-y-1">
        {flags.map((flag) => (
          <li key={flag} className="text-sm text-red-700 flex items-start gap-2">
            <span className="mt-1 shrink-0">·</span>
            {flag}
          </li>
        ))}
      </ul>
      <p className="text-xs text-red-600">
        Data sourced from CMS. Verify directly with the facility and your state health department.
      </p>
    </div>
  )
}
