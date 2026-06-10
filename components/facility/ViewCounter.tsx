"use client"

import { useEffect, useState } from "react"
import { Eye } from "lucide-react"

interface ViewCounterProps {
  ccn: string
  zipOrigin?: string
}

export function ViewCounter({ ccn, zipOrigin }: ViewCounterProps) {
  const [views, setViews] = useState<number | null>(null)

  useEffect(() => {
    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ccn, zip_origin: zipOrigin ?? null }),
    })
      .then((r) => r.json())
      .then((data) => setViews(data.views ?? null))
      .catch(() => {})
  }, [ccn, zipOrigin])

  if (views === null) return null

  return (
    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Eye className="h-3.5 w-3.5" />
      {views} {views === 1 ? "family" : "families"} viewed this profile this month
    </span>
  )
}
