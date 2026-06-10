import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ ccn: string }> }
) {
  const { ccn } = await params
  const supabase = createServiceClient()

  const { data: facility, error: facilityError } = await supabase
    .from("facilities")
    .select("*")
    .eq("ccn", ccn)
    .single()

  if (facilityError || !facility) {
    return NextResponse.json({ error: "Facility not found" }, { status: 404 })
  }

  const { data: score } = await supabase
    .from("fti_scores")
    .select("*")
    .eq("ccn", ccn)
    .single()

  return NextResponse.json({ facility, score: score ?? null })
}
