import { notFound } from "next/navigation"
import { createServiceClient } from "@/lib/supabase"
import { FacilityHeader } from "@/components/facility/FacilityHeader"
import { FTIScoreBreakdown } from "@/components/facility/FTIScoreBreakdown"
import { RedFlags } from "@/components/facility/RedFlags"
import { ClaimBanner } from "@/components/facility/ClaimBanner"
import { CareNavigatorCTA } from "@/components/facility/CareNavigatorCTA"
import { ViewCounter } from "@/components/facility/ViewCounter"
import { KeyMetrics } from "@/components/facility/KeyMetrics"
import { PlatinumScorecardView } from "@/components/facility/PlatinumScorecardView"
import { FoundingMemberCTA } from "@/components/founding/FoundingMemberCTA"
import { PageShell } from "@/components/shared/PageShell"
import { Separator } from "@/components/ui/separator"

interface FacilityPageProps {
  params: Promise<{ ccn: string }>
  searchParams: Promise<{ zip?: string }>
}

export async function generateMetadata({ params }: FacilityPageProps) {
  const { ccn } = await params
  const supabase = createServiceClient()
  const { data } = await supabase.from("facilities").select("facility_name, city, state").eq("ccn", ccn).single()
  if (!data) return {}
  return {
    title: `${data.facility_name} — frank.`,
    description: `Frank Trust Index score and CMS data for ${data.facility_name} in ${data.city}, ${data.state}.`,
  }
}

export default async function FacilityPage({ params, searchParams }: FacilityPageProps) {
  const { ccn } = await params
  const { zip } = await searchParams

  const supabase = createServiceClient()

  const [{ data: facility }, { data: score }] = await Promise.all([
    supabase.from("facilities").select("*").eq("ccn", ccn).single(),
    supabase.from("fti_scores").select("*").eq("ccn", ccn).single(),
  ])

  if (!facility) notFound()

  if (score?.beta_fti_band === "Platinum") {
    return <PlatinumScorecardView facility={facility} score={score} zipOrigin={zip} />
  }

  return (
    <main className="py-8">
      <PageShell>
        {/* Narrative in a readable main column; scannable facts + actions in a
            sticky sidebar. Stacks back to one column below lg. */}
        <div className="space-y-6 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_30rem] lg:items-start lg:gap-10 lg:space-y-0">
          <div className="min-w-0 space-y-6">
            <FacilityHeader facility={facility} score={score ?? null} />

            <div className="flex items-center justify-between">
              <ViewCounter ccn={ccn} zipOrigin={zip} />
            </div>

            <Separator />

            <RedFlags facility={facility} score={score ?? null} />

            {score && <FTIScoreBreakdown score={score} />}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-6">
            <KeyMetrics facility={facility} />

            <CareNavigatorCTA />

            <ClaimBanner ccn={ccn} facilityName={facility.facility_name} />

            <FoundingMemberCTA />

            <p className="text-xs text-muted-foreground">
              Data sourced from CMS publicly available datasets. Last updated:{" "}
              {facility.last_cms_update
                ? new Date(facility.last_cms_update).toLocaleDateString("en-US", { month: "long", year: "numeric" })
                : "unknown"}
              .
            </p>
          </aside>
        </div>
      </PageShell>
    </main>
  )
}
