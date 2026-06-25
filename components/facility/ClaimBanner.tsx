"use client"

import { useState } from "react"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

const schema = z.object({
  contact_name: z.string().min(3, "Name is required"),
  contact_email: z.string().email("Enter a valid email address"),
  contact_title: z.string().optional(),
  phone: z.string().optional(),
  message: z.string().optional(),
})

type FormErrors = Partial<Record<keyof z.infer<typeof schema>, string>>

interface ClaimBannerProps {
  ccn: string
  facilityName: string
  pitch?: boolean
}

export function ClaimBanner({ ccn, facilityName, pitch }: ClaimBannerProps) {
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [form, setForm] = useState({
    contact_name: "",
    contact_email: "",
    contact_title: "",
    phone: "",
    message: "",
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const result = schema.safeParse(form)
    if (!result.success) {
      const fieldErrors: FormErrors = {}
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormErrors
        if (!fieldErrors[key]) fieldErrors[key] = issue.message
      }
      setErrors(fieldErrors)
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      await fetch("/api/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ccn, ...form }),
      })
      setDone(true)
    } finally {
      setSubmitting(false)
    }
  }

  function setField<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  return (
    <>
      <div className="rounded-none border bg-muted/40 px-4 py-3 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {pitch
            ? <>Ready to respond to your score? Claim your profile and a frank. advisor will follow up within 2 business days.</>
            : <>Are you the operator of <span className="font-medium text-foreground">{facilityName}</span>?</>
          }
        </p>
        <Button variant="outline" size="sm" className="rounded-none shrink-0" onClick={() => setOpen(true)}>
          Claim this profile
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[90%] lg:max-w-md rounded-none">
          <DialogHeader>
            <DialogTitle className="text-lg">Claim your facility profile</DialogTitle>
            <DialogDescription className="text-sm">
              Our team will review your request and follow up within 2 business days.
            </DialogDescription>
          </DialogHeader>

          {done ? (
            <p className="text-sm py-4 text-center text-muted-foreground">
              Thanks — we&apos;ll be in touch soon.
            </p>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-3 mt-2">
              <div className="space-y-1">
                <Input
                className="rounded-none"
                  placeholder="Your name"
                  value={form.contact_name}
                  onChange={(e) => setField("contact_name", e.target.value)}
                />
                {errors.contact_name && (
                  <p className="pl-2 text-xs text-destructive">{errors.contact_name}</p>
                )}
              </div>
              <div className="space-y-1">
                <Input
                className="rounded-none"
                  placeholder="Your email"
                  value={form.contact_email}
                  onChange={(e) => setField("contact_email", e.target.value)}
                />
                {errors.contact_email && (
                  <p className="pl-2 text-xs text-destructive">{errors.contact_email}</p>
                )}
              </div>
              <Input
              className="rounded-none"
                placeholder="Your title (e.g. Administrator)"
                value={form.contact_title}
                onChange={(e) => setField("contact_title", e.target.value)}
              />
              <Input
              className="rounded-none"
                placeholder="Phone number"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
              />
              <Button type="submit" className="w-full rounded-none mt-3" size="lg" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit claim"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
