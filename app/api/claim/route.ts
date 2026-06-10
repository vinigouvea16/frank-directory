import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase"
import { Resend } from "resend"
import type { ClaimFormData } from "@/types/facility"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  const body: ClaimFormData = await request.json()
  const { ccn, contact_name, contact_email, contact_title, phone, message } = body

  if (!ccn || !contact_name || !contact_email) {
    return NextResponse.json(
      { error: "ccn, contact_name and contact_email are required" },
      { status: 400 }
    )
  }

  const supabase = createServiceClient()

  const { error: dbError } = await supabase.from("facility_claims").insert({
    ccn,
    contact_name,
    contact_email,
    contact_title: contact_title ?? null,
    phone: phone ?? null,
    message: message ?? null,
  })

  if (dbError) {
    console.error("claim insert error:", dbError)
    return NextResponse.json({ error: "Failed to submit claim" }, { status: 500 })
  }

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: process.env.RESEND_NOTIFY_EMAIL!,
    subject: `New facility claim — CCN ${ccn}`,
    text: [
      `Facility CCN: ${ccn}`,
      `Contact: ${contact_name} (${contact_email})`,
      contact_title ? `Title: ${contact_title}` : null,
      phone ? `Phone: ${phone}` : null,
      message ? `\nMessage:\n${message}` : null,
    ]
      .filter(Boolean)
      .join("\n"),
  })

  return NextResponse.json({ success: true })
}
