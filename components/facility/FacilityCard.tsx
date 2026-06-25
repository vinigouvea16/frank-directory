import Link from "next/link"
import { FTIBadge } from "./FTIBadge"
import { FTI_BANDS } from "@/lib/fti"
import type { FacilityWithScore } from "@/types/facility"
import { MapPin } from "lucide-react"

interface FacilityCardProps {
  facility: FacilityWithScore
}

export function FacilityCard({ facility }: FacilityCardProps) {
  const bandHex = facility.beta_fti_band ? (FTI_BANDS[facility.beta_fti_band]?.hex ?? "#E5E7EB") : "#E5E7EB"

  return (
    <Link href={`/facility/${facility.ccn}`} className="block group">
      <div
        className="bg-card rounded-none border border-border border-l-4 overflow-hidden transition-shadow hover:shadow-md"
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
