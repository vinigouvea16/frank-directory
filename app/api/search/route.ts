import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase"
import { resolveZip, RADIUS_OPTIONS, type RadiusMiles } from "@/lib/geo"

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const zip = searchParams.get("zip")?.trim()
  const name = searchParams.get("name")?.trim()
  const radiusParam = Number(searchParams.get("radius") ?? 5)
  const band = searchParams.get("band")?.trim() || null

  const supabase = createServiceClient()

  if (name) {
    if (name.length < 2) {
      return NextResponse.json({ error: "Name must be at least 2 characters" }, { status: 400 })
    }

    const { data, error } = await supabase.rpc("search_facilities_by_name", {
      p_name: name,
    })

    if (error) {
      console.error("search_facilities_by_name error:", error)
      return NextResponse.json({ error: "Search failed" }, { status: 500 })
    }

    return NextResponse.json({ facilities: data ?? [], location: null })
  }

  if (!zip) {
    return NextResponse.json({ error: "zip or name is required" }, { status: 400 })
  }

  const radius = (RADIUS_OPTIONS.includes(radiusParam as RadiusMiles)
    ? radiusParam
    : 5) as RadiusMiles

  const location = resolveZip(zip)
  if (!location) {
    return NextResponse.json({ error: "ZIP code not found" }, { status: 404 })
  }

  const [{ data, error }, { data: counts }] = await Promise.all([
    supabase.rpc("search_facilities", {
      p_lat: location.latitude,
      p_lng: location.longitude,
      p_radius_miles: radius,
      p_band: band,
    }),
    supabase.rpc("count_facilities_by_band", {
      p_lat: location.latitude,
      p_lng: location.longitude,
      p_radius_miles: radius,
    }),
  ])

  if (error) {
    console.error("search_facilities error:", error)
    return NextResponse.json({ error: "Search failed" }, { status: 500 })
  }

  const bandCounts = Object.fromEntries(
    (counts ?? []).map((row: { band: string; count: number }) => [row.band, row.count])
  )

  return NextResponse.json({
    facilities: data ?? [],
    location: { city: location.city, state: location.state, zip: location.zip },
    bandCounts,
  })
}
