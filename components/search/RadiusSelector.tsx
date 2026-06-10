"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RADIUS_OPTIONS, type RadiusMiles } from "@/lib/geo"

interface RadiusSelectorProps {
  value: RadiusMiles
  onChange: (value: RadiusMiles) => void
}

export function RadiusSelector({ value, onChange }: RadiusSelectorProps) {
  return (
    <Select
      value={String(value)}
      onValueChange={(v) => onChange(Number(v) as RadiusMiles)}
    >
      <SelectTrigger className="w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {RADIUS_OPTIONS.map((r) => (
          <SelectItem key={r} value={String(r)}>
            {r} mile{r !== 1 ? "s" : ""}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
