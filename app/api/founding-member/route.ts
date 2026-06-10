import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase"
import { Resend } from "resend"
import type { FoundingMemberFormData } from "@/types/facility"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  const body: FoundingMemberFormData = await request.json()
  const { name, email, facility_name, role } = body

  if (!name || !email) {
    return NextResponse.json({ error: "name and email are required" }, { status: 400 })
  }

  const supabase = createServiceClient()

  const { error: dbError } = await supabase.from("founding_member_interest").insert({
    name,
    email,
    facility_name: facility_name ?? null,
    role: role ?? null,
  })

  if (dbError) {
    console.error("founding member insert error:", dbError)
    return NextResponse.json({ error: "Failed to submit" }, { status: 500 })
  }

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: process.env.RESEND_NOTIFY_EMAIL!,
    subject: `New founding member interest — ${name}`,
    text: [
      `Name: ${name}`,
      `Email: ${email}`,
      facility_name ? `Facility: ${facility_name}` : null,
      role ? `Role: ${role}` : null,
    ]
      .filter(Boolean)
      .join("\n"),
  })

  return NextResponse.json({ success: true })
}
