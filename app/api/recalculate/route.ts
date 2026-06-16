import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase"
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

// Protected by a secret key — call this after each monthly CMS data import.
// GET /api/recalculate?secret=YOUR_SECRET
export async function GET(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret")
  if (secret !== process.env.RECALCULATE_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const supabase = createServiceClient()

  // Run recalculation (snapshots history first, then recalculates all scores)
  const { error: recalcError } = await supabase.rpc("recalculate_all_fti")
  if (recalcError) {
    console.error("recalculate_all_fti error:", recalcError)
    return NextResponse.json({ error: "Recalculation failed" }, { status: 500 })
  }

  // Fetch significant changes (>= 5 points or band change)
  const { data: changes, error: changesError } = await supabase.rpc("get_fti_changes", {
    p_min_delta: 5,
  })

  if (changesError) {
    console.error("get_fti_changes error:", changesError)
    return NextResponse.json({ error: "Could not retrieve changes" }, { status: 500 })
  }

  const rows = changes ?? []
  const bandChanges = rows.filter((r: { band_changed: boolean }) => r.band_changed)
  const scoreChanges = rows.filter((r: { band_changed: boolean }) => !r.band_changed)

  const formatRow = (r: {
    facility_name: string
    city: string
    prev_score: number
    new_score: number
    delta: number
    prev_band: string
    new_band: string
    band_changed: boolean
  }) => {
    const direction = r.delta > 0 ? `+${r.delta}` : String(r.delta)
    const bandNote = r.band_changed ? ` — ${r.prev_band} → ${r.new_band}` : ""
    return `  ${r.facility_name} (${r.city}): ${r.prev_score} → ${r.new_score} (${direction} pts)${bandNote}`
  }

  const emailBody = [
    `Monthly FTI recalculation complete — ${new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}`,
    "",
    `Total facilities with significant changes: ${rows.length}`,
    `  Band changes: ${bandChanges.length}`,
    `  Score-only changes (≥5 pts): ${scoreChanges.length}`,
    "",
    ...(bandChanges.length > 0
      ? ["── Band changes ──", ...bandChanges.map(formatRow), ""]
      : []),
    ...(scoreChanges.length > 0
      ? ["── Score changes (≥5 pts, same band) ──", ...scoreChanges.map(formatRow), ""]
      : []),
    ...(rows.length === 0 ? ["No significant score changes this month."] : []),
  ].join("\n")

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: process.env.RESEND_NOTIFY_EMAIL!,
    subject: `frank. — Monthly FTI update · ${rows.length} change${rows.length !== 1 ? "s" : ""}`,
    text: emailBody,
  })

  return NextResponse.json({
    success: true,
    changes: rows.length,
    band_changes: bandChanges.length,
  })
}
