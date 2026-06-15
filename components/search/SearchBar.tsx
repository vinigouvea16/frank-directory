"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { z } from "zod"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { RadiusSelector } from "./RadiusSelector"
import type { RadiusMiles } from "@/lib/geo"
import { Search } from "lucide-react"

const schema = z.object({
  zip: z.string().regex(/^\d{5}$/, "Enter a valid 5-digit ZIP code"),
})

interface SearchBarProps {
  defaultZip?: string
  defaultRadius?: RadiusMiles
  className?: string
}

export function SearchBar({ defaultZip = "", defaultRadius = 5, className }: SearchBarProps) {
  const router = useRouter()
  const [zip, setZip] = useState(defaultZip)
  const [radius, setRadius] = useState<RadiusMiles>(defaultRadius)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const result = schema.safeParse({ zip: zip.trim() })
    if (!result.success) {
      setError(result.error.issues[0].message)
      return
    }
    setError(null)
    router.push(`/search?zip=${result.data.zip}&radius=${radius}`)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={`flex items-center gap-2 w-full ${className ?? "max-w-lg"}`}>
      <div className="relative flex-1">
        <Input
          type="text"
          inputMode="numeric"
          placeholder="Enter ZIP code"
          value={zip}
          onChange={(e) => {
            setZip(e.target.value.replace(/\D/g, "").slice(0, 5))
            setError(null)
          }}
          className="w-full rounded-none"
          maxLength={5}
        />
        {error && (
          <p className="absolute left-0.5 top-full mt-0.5 text-xs pl-1.5 text-destructive">{error}</p>
        )}
      </div>
      <RadiusSelector value={radius} onChange={setRadius} />
      <Button type="submit" size="icon" className="rounded-none" aria-label="Search">
        <Search className="h-4 w-4" />
      </Button>
    </form>
  )
}
