import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { FTIBadge } from "./FTIBadge"
import type { FacilityWithScore } from "@/types/facility"
import { MapPin } from "lucide-react"

interface FacilityCardProps {
  facility: FacilityWithScore
}

export function FacilityCard({ facility }: FacilityCardProps) {
  return (
    <Link href={`/facility/${facility.ccn}`} className="block">
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3 overflow-hidden">
            <div className="flex-1 min-w-0 overflow-hidden">
              <h3 className="font-semibold text-sm leading-snug line-clamp-2">
                {facility.facility_name}
              </h3>
              <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 shrink-0" />
                <span>
                  {facility.city}, {facility.state}
                  {facility.distance_miles != null && ` · ${facility.distance_miles} mi`}
                </span>
              </div>
              {facility.ownership_type && (
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                  {facility.ownership_type}
                </p>
              )}
            </div>
            <div className="shrink-0 pt-0.5">
              <FTIBadge band={facility.fti_band} score={facility.fti_score} size="sm" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
