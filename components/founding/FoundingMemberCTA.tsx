"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

export function FoundingMemberCTA() {
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", facility_name: "" })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await fetch("/api/founding-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, role: "facility_owner" }),
      })
      setDone(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <p className="text-xs text-muted-foreground">
        Are you a facility?{" "}
        <button
          onClick={() => setOpen(true)}
          className="underline underline-offset-2 hover:text-foreground transition-colors"
        >
          50 founding member slots at $199/mo — locked forever.
        </button>
      </p>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Founding member interest</DialogTitle>
            <DialogDescription>
              Lock in $199/mo forever. 50 slots available. We&apos;ll reach out with next steps.
            </DialogDescription>
          </DialogHeader>

          {done ? (
            <p className="text-sm py-4 text-center text-muted-foreground">
              You&apos;re on the list — we&apos;ll be in touch soon.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 mt-2">
              <Input
                placeholder="Your name *"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
              <Input
                type="email"
                placeholder="Your email *"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
              <Input
                placeholder="Facility name"
                value={form.facility_name}
                onChange={(e) => setForm((f) => ({ ...f, facility_name: e.target.value }))}
              />
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Submitting…" : "Reserve my slot"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
