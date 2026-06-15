"use client"

import { useState } from "react"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

const schema = z.object({
  name: z.string().min(3, "Name is required"),
  email: z.string().email("Enter a valid email address"),
  facility_name: z.string().optional(),
})

type FormErrors = Partial<Record<keyof z.infer<typeof schema>, string>>

export function FoundingMemberCTA() {
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [form, setForm] = useState({ name: "", email: "", facility_name: "" })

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

  function setField<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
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
        <DialogContent className="max-w-[90%] lg:max-w-md rounded-none">
          <DialogHeader>
            <DialogTitle className="lg:text-lg">Founding member interest</DialogTitle>
            <DialogDescription className="lg:text-sm">
              Lock in $199/mo forever. 50 slots available. We&apos;ll reach out with next steps.
            </DialogDescription>
          </DialogHeader>

          {done ? (
            <p className="text-sm py-4 text-center text-muted-foreground">
              You&apos;re on the list — we&apos;ll be in touch soon.
            </p>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-3 mt-2">
              <div className="space-y-1">
                <Input 
                className="rounded-none"
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                />
                {errors.name && <p className="pl-2 text-xs text-destructive">{errors.name}</p>}
              </div>
              <div className="space-y-1">
                <Input 
                className="rounded-none"
                  placeholder="Your email"
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                />
                {errors.email && <p className="pl-2 text-xs text-destructive">{errors.email}</p>}
              </div>
              <Input 
              className="rounded-none"
                placeholder="Facility name"
                value={form.facility_name}
                onChange={(e) => setField("facility_name", e.target.value)}
              />
              <Button type="submit" className="w-full rounded-none mt-3" size="lg" disabled={submitting}>
                {submitting ? "Submitting…" : "Reserve my slot"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
