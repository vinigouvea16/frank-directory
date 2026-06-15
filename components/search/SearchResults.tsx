"use client"

import { useState } from "react"
import { FacilityCard } from "@/components/facility/FacilityCard"
import { Badge } from "@/components/ui/badge"
import type { FacilityWithScore, FTIBand } from "@/types/facility"
import { FTI_BANDS } from "@/lib/fti"

interface SearchResultsProps {
  facilities: FacilityWithScore[]
  location: { city: string; state: string; zip: string }
}

const ALL_BANDS = Object.keys(FTI_BANDS) as FTIBand[]

export function SearchResults({ facilities, location }: SearchResultsProps) {
  const [activeBand, setActiveBand] = useState<FTIBand | null>(null)

  const filtered = activeBand
    ? facilities.filter((f) => f.fti_band === activeBand)
    : facilities

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {facilities.length} facilit{facilities.length !== 1 ? "ies" : "y"} near{" "}
          <span className="font-medium text-foreground">{location.city}, {location.state}</span>
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => setActiveBand(null)}
          className={`text-xs px-3 py-1 rounded-sm border transition-colors ${activeBand === null ? "border-primary font-semibold" : ""}`}
          style={{ background: activeBand === null ? "hsl(var(--foreground))" : "", color: activeBand === null ? "hsl(var(--background))" : "" }}
        >
          All
        </button>
        {ALL_BANDS.map((band) => {
          const count = facilities.filter((f) => f.fti_band === band).length
          if (count === 0) return null
          const isActive = activeBand === band
          return (
            <button
              key={band}
              onClick={() => setActiveBand(isActive ? null : band)}
              className={`text-xs px-3 py-1 rounded-sm border transition-colors hover:border-foreground ${
                isActive
                  ? "font-semibold border-primary" // active styles
                  : "font-normal"   // inactive styles
              }`}
            >
              {band} ({count})
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">
          No facilities match this filter.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((facility) => (
            <FacilityCard key={facility.ccn} facility={facility} />
          ))}
        </div>
      )}
    </div>
  )
}
