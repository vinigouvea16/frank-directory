"use client"

import Link from "next/link"
import { FTIBadge } from "./FTIBadge"
import { FTI_BANDS } from "@/lib/fti"
import type { FacilityWithScore } from "@/types/facility"
import { MapPin } from "lucide-react"
import { cn } from "@/lib/utils"

interface FacilityCardProps {
  facility: FacilityWithScore
  /** When provided, a plain left-click at desktop widths selects the facility
   *  in the split-pane panel instead of navigating. Modifier/middle clicks and
   *  mobile taps keep normal link behavior. */
  onSelect?: (ccn: string) => void
  selected?: boolean
}

export function FacilityCard({ facility, onSelect, selected = false }: FacilityCardProps) {
  const bandHex = facility.beta_fti_band ? (FTI_BANDS[facility.beta_fti_band]?.hex ?? "#E5E7EB") : "#E5E7EB"

  function handleClick(e: React.MouseEvent) {
    if (!onSelect) return
    // Preserve real-link behavior for new-tab/window intents
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    // Split pane only exists at lg and up — mobile taps navigate as before
    if (!window.matchMedia("(min-width: 1024px)").matches) return
    e.preventDefault()
    onSelect(facility.ccn)
  }

  return (
    <Link
      href={`/facility/${facility.ccn}`}
      className="block group"
      onClick={handleClick}
      aria-current={selected ? "true" : undefined}
    >
      <div
        className={cn(
          "bg-card rounded-none border border-border border-l-4 overflow-hidden transition-shadow hover:shadow-md",
          selected && "border-foreground shadow-md"
        )}
        style={{ borderLeftColor: bandHex }}
      >
        <div className="px-4 py-4 flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors">
              {facility.facility_name}
            </h3>
            <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              <span>
                {facility.city}, {facility.state}
                {facility.distance_miles != null && ` · ${facility.distance_miles} mi`}
              </span>
            </div>
            {facility.ownership_type && (
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                {facility.ownership_type}
              </p>
            )}
          </div>

          <div className="shrink-0 text-right pt-0.5">
            <FTIBadge band={facility.beta_fti_band} score={facility.fti_score} size="sm" />
            {facility.number_of_certified_beds != null && (
              <p className="text-xs text-muted-foreground mt-1.5">
                {facility.number_of_certified_beds} beds
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
