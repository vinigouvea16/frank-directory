"use client"

import { useState, useCallback } from "react"
import { FacilityCard } from "@/components/facility/FacilityCard"
import type { FacilityWithScore, FTIBand } from "@/types/facility"
import { FTI_BANDS } from "@/lib/fti"

interface SearchResultsProps {
  facilities: FacilityWithScore[]
  location: { city: string; state: string; zip: string } | null
  searchZip?: string
  searchRadius?: number
  searchName?: string
  bandCounts?: Partial<Record<FTIBand, number>>
  /** Split-pane mode: desktop clicks select into the panel instead of navigating */
  onSelect?: (ccn: string) => void
  selectedCcn?: string | null
}

const ALL_BANDS = Object.keys(FTI_BANDS) as FTIBand[]

export function SearchResults({
  facilities: initialFacilities,
  location,
  searchZip,
  searchRadius,
  searchName,
  bandCounts: serverBandCounts,
  onSelect,
  selectedCcn,
}: SearchResultsProps) {
  const [activeBand, setActiveBand] = useState<FTIBand | null>(null)
  const [filteredFacilities, setFilteredFacilities] = useState<FacilityWithScore[] | null>(null)
  const [loading, setLoading] = useState(false)

  const displayFacilities = filteredFacilities ?? initialFacilities

  const handleBandSelect = useCallback(
    async (band: FTIBand | null) => {
      setActiveBand(band)

      if (!band) {
        setFilteredFacilities(null)
        return
      }

      // Name search — filter client-side (no location to re-query with)
      if (searchName) {
        setFilteredFacilities(initialFacilities.filter((f) => f.beta_fti_band === band))
        return
      }

      // ZIP search — fetch server-side with band filter to get correct results
      if (!searchZip) return

      setLoading(true)
      try {
        const params = new URLSearchParams({
          zip: searchZip,
          radius: String(searchRadius ?? 5),
          band,
        })
        const res = await fetch(`/api/search?${params}`)
        const json = await res.json()
        setFilteredFacilities(json.facilities ?? [])
      } catch {
        // Fallback to client-side filter on network error
        setFilteredFacilities(initialFacilities.filter((f) => f.beta_fti_band === band))
      } finally {
        setLoading(false)
      }
    },
    [initialFacilities, searchZip, searchRadius, searchName]
  )

  // For ZIP search: use server-side counts (accurate, no 50-result cap).
  // For name search: compute from the returned results (acceptable — small result sets).
  const bandCounts: Partial<Record<FTIBand, number>> = serverBandCounts
    ?? ALL_BANDS.reduce((acc, band) => {
        acc[band] = initialFacilities.filter((f) => f.beta_fti_band === band).length
        return acc
      }, {} as Record<FTIBand, number>)

  const locationLabel = location
    ? `near ${location.city}, ${location.state}`
    : searchName
    ? `matching "${searchName}"`
    : ""

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {activeBand
            ? `${bandCounts[activeBand] ?? displayFacilities.length} facilit${(bandCounts[activeBand] ?? displayFacilities.length) !== 1 ? "ies" : "y"} · ${activeBand}`
            : `${Object.values(bandCounts).reduce((a, b) => a + (b ?? 0), 0) || displayFacilities.length} facilit${displayFacilities.length !== 1 ? "ies" : "y"}`
          }{" "}
          {locationLabel && <span>{locationLabel}</span>}
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => handleBandSelect(null)}
          className={`text-xs px-3 py-1 rounded-sm border transition-colors ${
            activeBand === null ? "border-primary font-semibold" : ""
          }`}
          style={{
            background: activeBand === null ? "hsl(var(--foreground))" : "",
            color: activeBand === null ? "hsl(var(--background))" : "",
          }}
        >
          All
        </button>
        {ALL_BANDS.map((band) => {
          const count = bandCounts[band] ?? 0
          if (count === 0) return null
          const isActive = activeBand === band
          return (
            <button
              key={band}
              onClick={() => handleBandSelect(isActive ? null : band)}
              disabled={loading}
              className={`text-xs px-3 py-1 rounded-sm border transition-colors hover:border-foreground disabled:opacity-50 ${
                isActive ? "font-semibold border-primary" : "font-normal"
              }`}
            >
              {band} ({count})
            </button>
          )
        })}
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground py-8 text-center">Loading...</p>
      ) : displayFacilities.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">
          No facilities match this filter.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {displayFacilities.map((facility) => (
            <FacilityCard
              key={facility.ccn}
              facility={facility}
              onSelect={onSelect}
              selected={facility.ccn === selectedCcn}
            />
          ))}
        </div>
      )}
    </div>
  )
}
