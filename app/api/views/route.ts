import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase"
import { createHash } from "crypto"

export async function POST(request: NextRequest) {
  const { ccn, zip_origin } = await request.json()

  if (!ccn) {
    return NextResponse.json({ error: "ccn is required" }, { status: 400 })
  }

  // Hash the IP — never store raw IPs
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  const ip_hash = createHash("sha256").update(ip).digest("hex")
  const viewed_date = new Date().toISOString().split("T")[0]

  const supabase = createServiceClient()

  // Upsert respects the unique index (ccn, ip_hash, viewed_date) — silently ignores duplicate views
  const { error } = await supabase.from("facility_views").upsert(
    { ccn, ip_hash, viewed_date, zip_origin: zip_origin ?? null },
    { onConflict: "ccn,ip_hash,viewed_date", ignoreDuplicates: true }
  )

  if (error) {
    console.error("view insert error:", error)
    return NextResponse.json({ error: "Failed to record view" }, { status: 500 })
  }

  // Return the current month's count for this facility
  const start = new Date()
  start.setDate(1)
  const { count } = await supabase
    .from("facility_views")
    .select("*", { count: "exact", head: true })
    .eq("ccn", ccn)
    .gte("viewed_date", start.toISOString().split("T")[0])

  return NextResponse.json({ views: count ?? 0 })
}
