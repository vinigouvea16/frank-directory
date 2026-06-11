import { Button } from "@/components/ui/button"
import { ExternalLink } from "lucide-react"

export function CareNavigatorCTA() {
  return (
    <div className="rounded-none border bg-muted/40 px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium">Need help deciding?</p>
        <p className="text-sm text-muted-foreground">
          A frank. Care Navigator can guide you through the options and help you choose with confidence.
        </p>
      </div>
      <Button asChild variant="outline" size="sm" className="shrink-0 rounded-none">
        <a href="https://whatsfrank.com" target="_blank" rel="noopener noreferrer">
          Get a Care Navigator
          <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
        </a>
      </Button>
    </div>
  )
}
