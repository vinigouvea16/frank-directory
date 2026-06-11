"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

interface ClaimBannerProps {
  ccn: string
  facilityName: string
}

export function ClaimBanner({ ccn, facilityName }: ClaimBannerProps) {
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [form, setForm] = useState({
    contact_name: "",
    contact_email: "",
    contact_title: "",
    phone: "",
    message: "",
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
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

  return (
    <>
      <div className="rounded-none border bg-muted/40 px-4 py-3 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Are you the operator of <span className="font-medium text-foreground">{facilityName}</span>?
        </p>
        <Button variant="outline" size="sm" className="rounded-none" onClick={() => setOpen(true)}>
          Claim this profile
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Claim your facility profile</DialogTitle>
            <DialogDescription>
              Our team will review your request and follow up within 2 business days.
            </DialogDescription>
          </DialogHeader>

          {done ? (
            <p className="text-sm py-4 text-center text-muted-foreground">
              Thanks — we&apos;ll be in touch soon.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 mt-2">
              <Input
                placeholder="Your name *"
                required
                value={form.contact_name}
                onChange={(e) => setForm((f) => ({ ...f, contact_name: e.target.value }))}
              />
              <Input
                type="email"
                placeholder="Your email *"
                required
                value={form.contact_email}
                onChange={(e) => setForm((f) => ({ ...f, contact_email: e.target.value }))}
              />
              <Input
                placeholder="Your title (e.g. Administrator)"
                value={form.contact_title}
                onChange={(e) => setForm((f) => ({ ...f, contact_title: e.target.value }))}
              />
              <Input
                placeholder="Phone number"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit claim"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
