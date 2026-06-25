import type { Facility, FTIScore } from "@/types/facility"
import { FTI_BANDS, hasPositiveBand } from "@/lib/fti"
import { MapPin, Phone, Building2 } from "lucide-react"

interface FacilityHeaderProps {
  facility: Facility
  score: FTIScore | null
}

export function FacilityHeader({ facility, score }: FacilityHeaderProps) {
  const band = score?.beta_fti_band ?? null
  const bandConfig = band ? FTI_BANDS[band] : null
  const credentialed = band ? hasPositiveBand(band) : false

  return (
    <div
      className="bg-card rounded-none border border-border border-l-4 px-5 py-5"
      style={{ borderLeftColor: bandConfig?.hex ?? "#E5E7EB" }}
    >
      <div className="flex items-start gap-4">

        {/* Left: eyebrow + name + meta */}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-2">
            frank. · Trust Index Report
          </p>

          <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
            {facility.facility_name}
          </h1>

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-muted-foreground">
            {facility.address && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {facility.address}, {facility.city}, {facility.state} {facility.zip}
              </span>
            )}
            {facility.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 shrink-0" />
                {facility.phone}
              </span>
            )}
            {facility.ownership_type && (
              <span className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                {facility.ownership_type}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
            {facility.number_of_certified_beds != null && (
              <span>{facility.number_of_certified_beds} certified beds</span>
            )}
            {facility.number_of_residents != null && (
              <span>{Math.round(facility.number_of_residents)} avg. residents/day</span>
            )}
            {facility.years_in_operation != null && (
              <span>{facility.years_in_operation} years in operation</span>
            )}
            {facility.chain_name && (
              <span>{facility.chain_name}</span>
            )}
          </div>
        </div>

        {/* Right: score panel */}
        {score && band && bandConfig && (
          <div className="shrink-0 text-center">
            <div
              className="inline-flex flex-col items-center rounded-none px-3 py-2 min-w-16"
              style={{
                backgroundColor: bandConfig.hex + "18",
                border: `1.5px solid ${bandConfig.hex}40`,
              }}
            >
              <span
                className="text-3xl font-bold leading-none"
                style={{ color: bandConfig.hex }}
              >
                {score.fti_score != null ? Math.round(score.fti_score) : "—"}
              </span>
              <span className="text-xs text-muted-foreground mt-0.5">/ 100</span>
            </div>
            <p
              className="text-xs font-semibold mt-1.5"
              style={{ color: bandConfig.hex }}
            >
              {credentialed ? band : "Needs Attention"}
            </p>
          </div>
        )}

      </div>
    </div>
  )
}
