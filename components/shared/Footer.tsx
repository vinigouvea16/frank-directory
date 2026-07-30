import Link from "next/link"
import { ChevronDown } from "lucide-react"
import { PageShell } from "./PageShell"

// The collapsed summary line must always carry the two load-bearing
// protections (scores are analytical opinions; no CMS affiliation) so the
// disclaimer stays conspicuous on every page. Expanding reveals the full
// attorney-reviewable short version. Pattern pending attorney sign-off
// before production.
export function Footer() {
  return (
    <footer className="border-t w-full mt-auto">
      <PageShell className="py-6 text-xs text-muted-foreground space-y-2">
        <details className="group pr-4 max-w-5xl ">
          <summary className="flex cursor-pointer list-none items-center justify-center gap-1.5 text-center md:justify-start [&::-webkit-details-marker]:hidden">
            <span>
              Scores are analytical opinions derived from public CMS data. frank. is not affiliated
              with CMS or any government agency.{" "}
              <br className="lg:hidden"/>
              <span className="underline underline-offset-2 group-hover:text-foreground">
                Full disclaimer
              </span>
            </span>
            <ChevronDown className="h-3 w-3 shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <p className="leading-relaxed pt-2  text-center md:text-justify">
            All facility scores and data on this site are derived from publicly available government
            datasets, including CMS Care Compare and related federal sources. frank. is not
            affiliated with, endorsed by, or operated by the Centers for Medicare &amp; Medicaid
            Services (CMS) or any government agency. Scores are analytical composites, not facts
            certified by any government body, and frank. does not guarantee their accuracy,
            completeness, or timeliness. This site is for informational purposes only and does not
            constitute medical, legal, or financial advice.
          </p>
        </details>
        <p className="text-center md:text-left pr-4 max-w-5xl">
          See our full{" "}
          <Link href="/disclaimer" className="underline underline-offset-2 hover:text-foreground">
            Disclaimer
          </Link>{" "}
          and{" "}
          <Link href="/how-we-score" className="underline underline-offset-2 hover:text-foreground">
            How We Score
          </Link>{" "}
          pages for details.
        </p>
        <p className="text-center md:text-left pr-4 max-w-5xl">© {new Date().getFullYear()} frank. All rights reserved.</p>
      </PageShell>
    </footer>
  )
}
