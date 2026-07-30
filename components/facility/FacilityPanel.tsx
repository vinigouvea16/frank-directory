"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { X, MapPin, Phone } from "lucide-react"
import type { Facility, FTIScore } from "@/types/facility"
import { FTI_BANDS } from "@/lib/fti"
import { FTIBadge } from "./FTIBadge"
import { FTIScoreBreakdown } from "./FTIScoreBreakdown"
import { RedFlags } from "./RedFlags"
import { ViewCounter } from "./ViewCounter"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface FacilityPanelProps {
  ccn: string
  zipOrigin?: string
  onClose: () => void
}

interface PanelData {
  facility: Facility
  score: FTIScore | null
}

export function FacilityPanel({ ccn, zipOrigin, onClose }: FacilityPanelProps) {
  // State is keyed by CCN: when the selection changes, stored results for the
  // previous facility simply stop matching and the skeleton shows — no reset
  // setState needed inside the effect.
  const [result, setResult] = useState<{ ccn: string; data?: PanelData; error?: boolean } | null>(null)

  useEffect(() => {
    let cancelled = false

    fetch(`/api/facility/${ccn}`)
      .then((r) => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then((json: PanelData) => {
        if (!cancelled) setResult({ ccn, data: json })
      })
      .catch(() => {
        if (!cancelled) setResult({ ccn, error: true })
      })

    return () => {
      cancelled = true
    }
  }, [ccn])

  const current = result?.ccn === ccn ? result : null
  const data = current?.data ?? null
  const error = current?.error ?? false

  const isPlatinum = data?.score?.beta_fti_band === "Platinum"
  const platinumHex = FTI_BANDS.Platinum.hex

  return (
    <aside
      aria-label="Facility preview"
      className="bg-card border border-border rounded-none 2xl:w-[89%] flex max-h-[calc(100vh-3rem)] flex-col overflow-hidden"
    >
      <div className="flex items-center justify-between border-b px-4 py-2">
        <span className="text-xs uppercase tracking-wide text-muted-foreground">
          Facility preview
        </span>
        <button
          onClick={onClose}
          aria-label="Close preview"
          className="text-muted-foreground hover:text-foreground transition-colors p-1"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-y-auto px-5 py-5">
        {error ? (
          <p className="text-sm text-destructive py-8 text-center">
            Couldn&apos;t load this facility. Please try again.
          </p>
        ) : !data ? (
          <PanelSkeleton />
        ) : (
          <div className="space-y-5">
            <div
              className={cn(isPlatinum && "border-l-4 pl-4")}
              style={isPlatinum ? { borderLeftColor: platinumHex } : undefined}
            >
              <div className="flex items-start justify-between gap-3">
                <h2
                  className={cn(
                    "font-semibold leading-snug",
                    isPlatinum ? "font-display text-3xl font-bold tracking-tight" : "font-heading text-xl"
                  )}
                >
                  {data.facility.facility_name}
                </h2>
                <div className="shrink-0 pt-1">
                  <FTIBadge band={data.score?.beta_fti_band ?? null} score={data.score?.fti_score} size="sm" />
                </div>
              </div>

              <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3 w-3 shrink-0" />
                  {data.facility.address ? `${data.facility.address}, ` : ""}
                  {data.facility.city}, {data.facility.state} {data.facility.zip}
                </p>
                {data.facility.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3 w-3 shrink-0" />
                    {data.facility.phone}
                  </p>
                )}
                {data.facility.ownership_type && <p>{data.facility.ownership_type}</p>}
              </div>
            </div>

            <ViewCounter ccn={ccn} zipOrigin={zipOrigin} />

            <RedFlags facility={data.facility} score={data.score} />

            {data.score && (
              <>
                <Separator />
                <FTIScoreBreakdown score={data.score} />
              </>
            )}

            <Separator />

            <Button asChild className="w-full rounded-none" size="lg">
              <Link href={`/facility/${ccn}`}>
                {isPlatinum ? "View Platinum scorecard →" : "View full profile →"}
              </Link>
            </Button>
          </div>
        )}
      </div>
    </aside>
  )
}

function PanelSkeleton() {
  return (
    <div className="space-y-5 animate-pulse" aria-hidden="true">
      <div className="space-y-2">
        <div className="h-6 w-3/4 bg-muted" />
        <div className="h-3 w-1/2 bg-muted" />
        <div className="h-3 w-1/3 bg-muted" />
      </div>
      <div className="space-y-2 pt-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-4 w-full bg-muted" />
        ))}
      </div>
      <div className="h-10 w-full bg-muted" />
    </div>
  )
}
