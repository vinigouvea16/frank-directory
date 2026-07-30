import { createServiceClient } from "@/lib/supabase"
import { resolveZip, type RadiusMiles } from "@/lib/geo"
import { SearchHeader } from "@/components/search/SearchHeader"
import { SearchWorkspace } from "@/components/search/SearchWorkspace"
import { PageShell } from "@/components/shared/PageShell"
import type { FacilityWithScore } from "@/types/facility"

interface SearchPageProps {
  searchParams: Promise<{ zip?: string; radius?: string; name?: string; selected?: string }>
}

// The header spans the rail (the wordmark lives in it); everything below
// renders through PageShell so it shares the same left edge as the footer
// and every other left-aligned page.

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
      <main className="py-6">
        <PageShell rail={false} className="mb-6">
          <SearchHeader defaultName={name} defaultMode="name" />
        </PageShell>
        <PageShell>
          {error ? (
            <p className="text-sm text-destructive">Search failed. Please try again.</p>
          ) : (
            <SearchWorkspace
              facilities={facilities}
              location={null}
              searchName={name.trim()}
            />
          )}
        </PageShell>
      </main>
    )
  }

  // No query at all
  if (!zip) {
    return (
      <main className="py-6">
        <PageShell rail={false} className="mb-8">
          <SearchHeader />
        </PageShell>
        <PageShell>
          <p className="text-muted-foreground text-sm">Enter a ZIP code or facility name to search.</p>
        </PageShell>
      </main>
    )
  }

  // ZIP search
  const location = resolveZip(zip)

  if (!location) {
    return (
      <main className="py-6">
        <PageShell rail={false} className="mb-8">
          <SearchHeader defaultZip={zip} defaultRadius={radius} />
        </PageShell>
        <PageShell>
          <p className="text-sm text-destructive">ZIP code not found. Please try another.</p>
        </PageShell>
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
    <main className="py-4">
      <PageShell rail={false} className="mb-6">
        <SearchHeader defaultZip={zip} defaultRadius={radius} />
      </PageShell>

      <PageShell>
        {error ? (
          <p className="text-sm text-destructive">Search failed. Please try again.</p>
        ) : (
          <SearchWorkspace
            facilities={facilities}
            location={{ city: location.city, state: location.state, zip: location.zip }}
            searchZip={zip}
            searchRadius={radius}
            bandCounts={bandCounts}
          />
        )}
      </PageShell>
    </main>
  )
}
