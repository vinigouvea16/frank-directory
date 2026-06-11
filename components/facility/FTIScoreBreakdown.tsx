import type { FTIScore } from "@/types/facility"
import { FTI_FACTORS } from "@/lib/fti"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface FTIScoreBreakdownProps {
  score: FTIScore
}

export function FTIScoreBreakdown({ score }: FTIScoreBreakdownProps) {
  return (
    <div className="space-y-3 px-2">
      <h2 className="font-heading font-semibold text-lg">Score Breakdown</h2>
      <div className="space-y-2">
        {FTI_FACTORS.map((factor) => {
          const value = score[factor.key as keyof FTIScore] as number | null
          const pct = value != null ? (value / factor.max) * 100 : 0

          return (
            <div key={factor.key}>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="flex items-center gap-1.5">
                  {factor.label}
                  {factor.provisional && (
                    <Badge variant="outline" className="text-xs py-0 px-1.5">provisional</Badge>
                  )}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {value?.toFixed(1) ?? "—"} / {factor.max}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-foreground transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
      <Separator />
      <div className="flex items-center justify-between text-sm font-medium">
        <span>Total FTI Score</span>
        <span className="font-mono">{score.fti_score?.toFixed(1) ?? "—"} / 100</span>
      </div>
      {(score.f3_provisional || score.f4_provisional) && (
        <p className="text-xs text-muted-foreground">
          Provisional factors reflect baseline values. Final scores will be updated as credentialing data is collected.
        </p>
      )}
    </div>
  )
}
