import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t mt-auto">
      <div className="mx-auto max-w-5xl py-6 px-4 text-xs text-muted-foreground text-center md:text-justify space-y-2">
        <p className="leading-relaxed">
          All facility scores and data on this site are derived from publicly available government datasets, including
          CMS Care Compare and related federal sources. frank. is not affiliated with, endorsed by, or operated by the
          Centers for Medicare &amp; Medicaid Services (CMS) or any government agency. Scores are analytical composites,
          not facts certified by any government body, and frank. does not guarantee their accuracy, completeness, or
          timeliness. This site is for informational purposes only and does not constitute medical, legal, or financial
          advice. 
          <br/>See our full{" "}
          <Link href="/disclaimer" className="underline underline-offset-2 hover:text-foreground">
            Disclaimer
          </Link>{" "}
          and{" "}
          <Link href="/how-we-score" className="underline underline-offset-2 hover:text-foreground">
            How We Score
          </Link>{" "}
          pages for details.
        </p>
        <p className="">© {new Date().getFullYear()} frank. All rights reserved.</p>
      </div>
    </footer>
  )
}
