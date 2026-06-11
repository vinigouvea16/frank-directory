"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { RadiusSelector } from "./RadiusSelector"
import type { RadiusMiles } from "@/lib/geo"
import { Search } from "lucide-react"

interface SearchBarProps {
  defaultZip?: string
  defaultRadius?: RadiusMiles
  className?: string
}

export function SearchBar({ defaultZip = "", defaultRadius = 5, className }: SearchBarProps) {
  const router = useRouter()
  const [zip, setZip] = useState(defaultZip)
  const [radius, setRadius] = useState<RadiusMiles>(defaultRadius)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const clean = zip.trim().replace(/\D/g, "").slice(0, 5)
    if (clean.length !== 5) return
    router.push(`/search?zip=${clean}&radius=${radius}`)
  }

  return (
    <form onSubmit={handleSubmit} className={`flex items-center gap-2 w-full ${className ?? "max-w-lg"}`}>
      <Input
        type="text"
        inputMode="numeric"
        placeholder="Enter ZIP code"
        value={zip}
        onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
        className="flex-1 rounded-none"
        maxLength={5}
        required
      />
      <RadiusSelector value={radius} onChange={setRadius} />
      <Button type="submit" size="icon" className="rounded-none" aria-label="Search">
        <Search className="h-4 w-4" />
      </Button>
    </form>
  )
}
