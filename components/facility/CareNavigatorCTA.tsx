import { Button } from "@/components/ui/button"
import { ExternalLink } from "lucide-react"

export function CareNavigatorCTA() {
  return (
    <div className="rounded-none border bg-muted/40 px-4 py-4 flex flex-col lg:flex-row sm:items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium">Not sure what to do with this information?</p>
        <p className="text-sm text-muted-foreground">
          frank.&apos;s Care Navigator is a plain-English guide for families navigating nursing home placement — what to ask, what to avoid, and how the system actually works.
        </p>
      </div>
      <Button asChild variant="outline" size="sm" className="shrink-0 rounded-none">
        <a href="https://whatsfrank.com/book" target="_blank" rel="noopener noreferrer">
          Get the guide
          <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
        </a>
      </Button>
    </div>
  )
}
