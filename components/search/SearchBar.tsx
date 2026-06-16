"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { z } from "zod"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { RadiusSelector } from "./RadiusSelector"
import type { RadiusMiles } from "@/lib/geo"
import { Search } from "lucide-react"

const zipSchema = z.object({
  zip: z.string().regex(/^\d{5}$/, "Enter a valid 5-digit ZIP code"),
})

const nameSchema = z.object({
  name: z.string().min(2, "Enter at least 2 characters"),
})

type SearchMode = "zip" | "name"

interface SearchBarProps {
  defaultZip?: string
  defaultName?: string
  defaultRadius?: RadiusMiles
  defaultMode?: SearchMode
  className?: string
}

export function SearchBar({
  defaultZip = "",
  defaultName = "",
  defaultRadius = 5,
  defaultMode = "zip",
  className,
}: SearchBarProps) {
  const router = useRouter()
  const [mode, setMode] = useState<SearchMode>(defaultMode)
  const [zip, setZip] = useState(defaultZip)
  const [name, setName] = useState(defaultName)
  const [radius, setRadius] = useState<RadiusMiles>(defaultRadius)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (mode === "zip") {
      const result = zipSchema.safeParse({ zip: zip.trim() })
      if (!result.success) {
        setError(result.error.issues[0].message)
        return
      }
      router.push(`/search?zip=${result.data.zip}&radius=${radius}`)
    } else {
      const result = nameSchema.safeParse({ name: name.trim() })
      if (!result.success) {
        setError(result.error.issues[0].message)
        return
      }
      router.push(`/search?name=${encodeURIComponent(result.data.name)}`)
    }
  }

  function switchMode(next: SearchMode) {
    setMode(next)
    setError(null)
  }

  return (
    <div className={className ?? "max-w-xl"}>
      {/* Mode tabs */}
      <div className="flex mb-2">
        <button
          type="button"
          onClick={() => switchMode("zip")}
          className={`text-xs px-3 py-1.5 border-b-2 transition-colors ${
            mode === "zip"
              ? "border-foreground text-foreground font-medium"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          ZIP Code
        </button>
        <button
          type="button"
          onClick={() => switchMode("name")}
          className={`text-xs px-3 py-1.5 border-b-2 transition-colors ${
            mode === "name"
              ? "border-foreground text-foreground font-medium"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Facility Name
        </button>
      </div>

      {/* Search form */}
      <form onSubmit={handleSubmit} noValidate className="flex items-center gap-2 w-full">
        <div className="relative flex-1">
          {mode === "zip" ? (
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
          ) : (
            <Input
              type="text"
              placeholder="Facility name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError(null)
              }}
              className="w-full rounded-none"
            />
          )}
          {error && (
            <p className="absolute left-0.5 top-full mt-0.5 text-xs pl-1.5 text-destructive">
              {error}
            </p>
          )}
        </div>

        {mode === "zip" && <RadiusSelector value={radius} onChange={setRadius} />}

        <Button type="submit" size="icon" className="rounded-none" aria-label="Search">
          <Search className="h-4 w-4" />
        </Button>
      </form>
    </div>
  )
}
