import { FTIBadge } from "./FTIBadge"
import type { Facility, FTIScore } from "@/types/facility"
import { MapPin, Phone, Building2 } from "lucide-react"

interface FacilityHeaderProps {
  facility: Facility
  score: FTIScore | null
}

export function FacilityHeader({ facility, score }: FacilityHeaderProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-4">
        <h1 className="font-heading text-2xl font-bold leading-tight">
          {facility.facility_name}
        </h1>
        {score && (
          <div className="shrink-0 text-right">
            <FTIBadge band={score.fti_band} score={score.fti_score} />
            <p className="text-xs text-muted-foreground mt-1">Frank Trust Index</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        {facility.address && (
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {facility.address}, {facility.city}, {facility.state} {facility.zip}
          </span>
        )}
        {facility.phone && (
          <span className="flex items-center gap-1">
            <Phone className="h-3.5 w-3.5 shrink-0" />
            {facility.phone}
          </span>
        )}
        {facility.ownership_type && (
          <span className="flex items-center gap-1">
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            {facility.ownership_type}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-4 text-sm">
        {facility.number_of_certified_beds != null && (
          <span>
            <span className="font-medium">{facility.number_of_certified_beds}</span>{" "}
            <span className="text-muted-foreground">certified beds</span>
          </span>
        )}
        {facility.number_of_residents != null && (
          <span>
            <span className="font-medium">{Math.round(facility.number_of_residents)}</span>{" "}
            <span className="text-muted-foreground">avg. residents/day</span>
          </span>
        )}
        {facility.years_in_operation != null && (
          <span>
            <span className="font-medium">{facility.years_in_operation}</span>{" "}
            <span className="text-muted-foreground">years in operation</span>
          </span>
        )}
      </div>
    </div>
  )
}
