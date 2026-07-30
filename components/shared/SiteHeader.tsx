import Link from "next/link"
import { PageShell } from "./PageShell"

// Chrome-page counterpart of SearchHeader: the wordmark sits top-left in the
// rail space so facility/how-we-score/disclaimer share the same visual anchor
// as the search page, with "How we score" as the right-side utility link.
export function SiteHeader() {
  return (
    <PageShell rail={false} className="pt-6">
      <header className="flex w-full items-center justify-between gap-x-6">
        <Link
          href="/"
          className="text-[clamp(2.25rem,7.5vw,3rem)] font-extrabold tracking-[-0.04em] lg:mx-6"
          aria-label="frank. home"
        >
          frank.
        </Link>

        <nav className="text-sm text-muted-foreground lg:text-base lg:mr-2">
          <Link href="/how-we-score" className="hover:text-foreground transition-colors">
            How we score
          </Link>
        </nav>
      </header>
    </PageShell>
  )
}
