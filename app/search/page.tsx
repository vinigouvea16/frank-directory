import { createServiceClient } from "@/lib/supabase"
import { resolveZip, type RadiusMiles } from "@/lib/geo"
import { SearchBar } from "@/components/search/SearchBar"
import { SearchResults } from "@/components/search/SearchResults"
import type { FacilityWithScore } from "@/types/facility"

interface SearchPageProps {
  searchParams: Promise<{ zip?: string; radius?: string; name?: string }>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { zip, radius: radiusParam, name } = await searchParams
  const radius = (Number(radiusParam ?? 5)) as RadiusMiles

  const supabase = createServiceClient()

  if (name?.trim()) {
    const { data, error } = await supabase.rpc("search_facilities_by_name", {
      p_name: name.trim(),
    })

    const facilities: FacilityWithScore[] = error ? [] : (data ?? [])

    return (
      <main className="mx-auto max-w-5xl w-full px-4 py-8">
        <div className="mb-6">
          <SearchBar defaultName={name} defaultMode="name" className="max-w-xl" />
        </div>
        {error ? (
          <p className="text-sm text-destructive">Search failed. Please try again.</p>
        ) : (
          <SearchResults
            facilities={facilities}
            location={null}
            searchName={name.trim()}
          />
        )}
      </main>
    )
  }

  // No query at all
  if (!zip) {
    return (
      <main className="mx-auto max-w-5xl w-full px-4 py-10">
        <div className="mb-8">
          <SearchBar className="max-w-xl" />
        </div>
        <p className="text-muted-foreground text-sm">Enter a ZIP code or facility name to search.</p>
      </main>
    )
  }

  // ZIP search
  const location = resolveZip(zip)

  if (!location) {
    return (
      <main className="mx-auto max-w-5xl w-full px-4 py-10">
        <div className="mb-8">
          <SearchBar defaultZip={zip} defaultRadius={radius} className="max-w-xl" />
        </div>
        <p className="text-sm text-destructive">ZIP code not found. Please try another.</p>
      </main>
    )
  }

  const [{ data, error }, { data: counts }] = await Promise.all([
    supabase.rpc("search_facilities", {
      p_lat: location.latitude,
      p_lng: location.longitude,
      p_radius_miles: radius,
      p_band: null,
    }),
    supabase.rpc("count_facilities_by_band", {
      p_lat: location.latitude,
      p_lng: location.longitude,
      p_radius_miles: radius,
    }),
  ])

  const facilities: FacilityWithScore[] = error ? [] : (data ?? [])
  const bandCounts = Object.fromEntries(
    (counts ?? []).map((row: { band: string; count: number }) => [row.band, row.count])
  )

  return (
    <main className="mx-auto max-w-5xl w-full px-4 py-8">
      <div className="mb-6">
        <SearchBar defaultZip={zip} defaultRadius={radius} className="max-w-xl" />
      </div>

      {error ? (
        <p className="text-sm text-destructive">Search failed. Please try again.</p>
      ) : (
        <SearchResults
          facilities={facilities}
          location={{ city: location.city, state: location.state, zip: location.zip }}
          searchZip={zip}
          searchRadius={radius}
          bandCounts={bandCounts}
        />
      )}
    </main>
  )
}
