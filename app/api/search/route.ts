import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase"
import { resolveZip, RADIUS_OPTIONS, type RadiusMiles } from "@/lib/geo"

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const zip = searchParams.get("zip")?.trim()
  const radiusParam = Number(searchParams.get("radius") ?? 5)

  if (!zip) {
    return NextResponse.json({ error: "zip is required" }, { status: 400 })
  }

  const radius = (RADIUS_OPTIONS.includes(radiusParam as RadiusMiles)
    ? radiusParam
    : 5) as RadiusMiles

  const location = resolveZip(zip)
  if (!location) {
    return NextResponse.json({ error: "ZIP code not found" }, { status: 404 })
  }

  const supabase = createServiceClient()

  const { data, error } = await supabase.rpc("search_facilities", {
    p_lat: location.latitude,
    p_lng: location.longitude,
    p_radius_miles: radius,
  })

  if (error) {
    console.error("search_facilities error:", error)
    return NextResponse.json({ error: "Search failed" }, { status: 500 })
  }

  return NextResponse.json({
    facilities: data ?? [],
    location: { city: location.city, state: location.state, zip: location.zip },
  })
}
