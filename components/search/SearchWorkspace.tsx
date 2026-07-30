"use client"

import { useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { SearchResults } from "./SearchResults"
import { FacilityPanel } from "@/components/facility/FacilityPanel"
import type { FacilityWithScore, FTIBand } from "@/types/facility"

interface SearchWorkspaceProps {
  facilities: FacilityWithScore[]
  location: { city: string; state: string; zip: string } | null
  searchZip?: string
  searchRadius?: number
  searchName?: string
  bandCounts?: Partial<Record<FTIBand, number>>
}

// Desktop (lg+): Google-style split pane — results column left, facility
// preview panel right, selection tracked in the URL (?selected=ccn).
// Mobile: the panel never renders; cards navigate to the full page.
export function SearchWorkspace(props: SearchWorkspaceProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selected = searchParams.get("selected")

  const select = useCallback(
    (ccn: string) => {
      const params = new URLSearchParams(searchParams.toString())
      const isFirstSelection = !params.get("selected")
      params.set("selected", ccn)
      const url = `/search?${params.toString()}`
      // First open pushes history (Back closes the panel); switching between
      // facilities replaces, so Back doesn't replay every click.
      if (isFirstSelection) {
        router.push(url, { scroll: false })
      } else {
        router.replace(url, { scroll: false })
      }
    },
    [router, searchParams]
  )

  const close = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete("selected")
    const query = params.toString()
    router.replace(query ? `/search?${query}` : "/search", { scroll: false })
  }, [router, searchParams])

  return (
    <div className="flex flex-col gap-6 lg:px-4 xl:px-0 lg:flex-row lg:items-start">
      <div className="lg:w-[50%] xl:w-[40%]">
        <SearchResults {...props} onSelect={select} selectedCcn={selected} />
      </div>

      <div className="hidden lg:block mt-9 lg:sticky lg:top-6 lg:flex-1 lg:min-w-0">
        {selected ? (
          <FacilityPanel ccn={selected} zipOrigin={props.searchZip} onClose={close} />
        ) : (
          <div className="flex min-h-96 items-center justify-center text-sm text-muted-foreground/70">
            Select a facility to preview it here.
          </div>
        )}
      </div>
    </div>
  )
}
