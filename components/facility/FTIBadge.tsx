import { Badge } from "@/components/ui/badge"
import { FTI_BANDS, hasPositiveBand } from "@/lib/fti"
import type { FTIBand } from "@/types/facility"
import { cn } from "@/lib/utils"

interface FTIBadgeProps {
  band: FTIBand | null
  score?: number | null
  size?: "sm" | "md"
}

export function FTIBadge({ band, score, size = "md" }: FTIBadgeProps) {
  if (!band) return null

  const config = FTI_BANDS[band] ?? FTI_BANDS["Needs Attention"]
  const credentialed = hasPositiveBand(band)

  return (
    <div className={cn("flex items-center gap-1.5", size === "sm" && "text-sm")}>
      <Badge className={cn(config.color, "font-semibold border-0", size === "sm" && "text-xs px-2 py-0")}>
        {credentialed ? config.label : "Needs Attention"}
      </Badge>
      {score != null && (
        <span className="text-muted-foreground font-mono text-sm">
          {score.toFixed(1)}
        </span>
      )}
    </div>
  )
}
