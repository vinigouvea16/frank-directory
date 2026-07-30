import Link from "next/link"

export const metadata = {
  title: "Disclaimer — frank.",
  description: "Legal disclaimer for frank. facility scores and data.",
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h2 className="font-semibold text-base">{title}</h2>
      <div className="text-sm text-muted-foreground leading-relaxed space-y-2">{children}</div>
    </div>
  )
}

export default function DisclaimerPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 space-y-10">
      <div className="space-y-2 border-b border-border pb-6">
        <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">frank.</p>
        <h1 className="text-3xl font-bold tracking-tight">Disclaimer</h1>
        <p className="text-sm text-muted-foreground">
          Questions? Contact us at{" "}
          <a href="mailto:hello@whatsfrank.com" className="underline underline-offset-2 hover:text-foreground">
            hello@whatsfrank.com
          </a>
        </p>
      </div>

      <div className="space-y-8">
        <Section title="Data Source & Independence">
          <p>
            frank. scores and profiles are built entirely from publicly available government data — primarily the CMS
            Nursing Home Care Compare dataset, the Medicare Payroll-Based Journal staffing data, and related federal
            sources published by the Centers for Medicare &amp; Medicaid Services (CMS). frank. does not accept
            self-reported data from facilities for baseline scoring, and no facility can purchase, influence, or improve
            its baseline score. Facilities may apply for full frank. credentialing, which adds independently verified
            information beyond the public baseline — but credentialing fees fund the verification process itself, not
            the outcome of that process.
          </p>
        </Section>

        <Section title="No Affiliation with CMS or Any Government Agency">
          <p>
            frank. is an independent, privately operated platform. It is not affiliated with, endorsed by, sponsored
            by, or operated on behalf of CMS, Medicare, Medicaid, or any federal, state, or local government agency.
            References to CMS data are solely to identify the source of the underlying information.
          </p>
        </Section>

        <Section title="Scores Are Analytical Opinions, Not Certifications">
          <p>
            The Frank Trust Index (FTI) is an analytical composite score reflecting frank.&apos;s methodology applied to
            public data as of the date shown. It is an opinion derived from that data — not a license, certification,
            accreditation, or determination by any government body. A facility&apos;s FTI score should be one input among
            several a family or professional uses when evaluating a facility, not a substitute for independent research,
            a personal visit, or professional guidance.
          </p>
        </Section>

        <Section title="Not Medical, Legal, or Financial Advice">
          <p>
            Nothing on this site constitutes medical, legal, or financial advice. frank. does not recommend any
            specific facility for any specific individual&apos;s care needs. Decisions about a loved one&apos;s care should be
            made in consultation with qualified medical professionals, discharge planners, elder law attorneys, or
            financial advisors as appropriate.
          </p>
        </Section>

        <Section title="Accuracy & Currency of Data">
          <p>
            frank. updates scores as new CMS data is published, generally on a monthly cycle aligned with CMS&apos;s own
            release schedule. Because the underlying data is sourced from third parties, frank. cannot guarantee that
            it is current, complete, or free of error at every moment, and a facility&apos;s real-world status may have
            changed since the most recent data refresh. The date of the most recent data update is displayed on each
            facility profile.
          </p>
        </Section>

        <Section title="Data Dispute Process">
          <p>
            If you believe a specific data point on a facility profile is factually incorrect — as opposed to
            disagreeing with a survey finding, a regulatory determination, or a government enforcement action — you may
            contact us at{" "}
            <a href="mailto:hello@whatsfrank.com" className="underline underline-offset-2 hover:text-foreground">
              hello@whatsfrank.com
            </a>
            . frank. reviews disputes and corrects scores only when the underlying government source record itself is
            demonstrably wrong. frank. does not remove, alter, or suppress a facility&apos;s profile based solely on a
            request from that facility or its ownership; CMS-certified facilities are licensed, regulated businesses,
            and their public regulatory record is not subject to removal at their request.
          </p>
        </Section>

        <Section title="No Warranty">
          <p>
            This site and its content are provided &ldquo;as is&ldquo; and &ldquo;as available,&ldquo; without warranties of any kind, express
            or implied, including but not limited to warranties of accuracy, merchantability, fitness for a particular
            purpose, or non-infringement.
          </p>
        </Section>

        <Section title="Limitation of Liability">
          <p>
            To the fullest extent permitted by law, frank. and its founders, employees, and contributors are not liable
            for any direct, indirect, incidental, or consequential damages arising from your use of, or reliance on,
            this site or its content, including any decisions made regarding care placement.
          </p>
        </Section>

        <Section title="Third-Party Links">
          <p>
            This site may link to third-party sources, including government data portals. frank. does not control and
            is not responsible for the content, accuracy, or availability of third-party sites.
          </p>
        </Section>

        <Section title="Trademarks">
          <p>
            &ldquo;frank.,&ldquo; &ldquo;Frank Trust Index,&ldquo; and &ldquo;FTI&ldquo; are trademarks of frank. Use of these marks without permission
            is prohibited.
          </p>
        </Section>
      </div>

      <div className="border-t border-border pt-6 flex gap-4 text-xs text-muted-foreground">
        <Link href="/how-we-score" className="underline underline-offset-2 hover:text-foreground">
          How We Score
        </Link>
        <a href="mailto:hello@whatsfrank.com" className="underline underline-offset-2 hover:text-foreground">
          Contact
        </a>
      </div>
    </main>
  )
}
