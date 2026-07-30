import Link from "next/link"
import { SearchBar } from "./SearchBar"
import type { RadiusMiles } from "@/lib/geo"

interface SearchHeaderProps {
  defaultZip?: string
  defaultName?: string
  defaultRadius?: RadiusMiles
  defaultMode?: "zip" | "name"
}

// Google-style results header: wordmark + search bar grouped left,
// "How we score" as a discrete utility link on the right.
// On mobile the search bar wraps to its own full-width row below.
export function SearchHeader({ defaultZip, defaultName, defaultRadius, defaultMode }: SearchHeaderProps) {
  return (
    <header className="flex w-full flex-wrap items-center gap-x-6 gap-y-3 ">
      <Link
        href="/"
        className="text-[clamp(2.25rem,7.5vw,3rem)] font-extrabold tracking-[-0.04em] lg:mt-6 lg:mx-6"
        aria-label="frank. home"
      >
        frank.
      </Link>

      <nav className="order-2 ml-auto text-sm text-muted-foreground lg:text-base lg:order-3 lg:mt-7 lg:mr-2">
        <Link href="/how-we-score" className="hover:text-foreground transition-colors">
          How we score
        </Link>
      </nav>

      <div className="order-3 w-full lg:order-2 lg:w-auto lg:max-w-xl lg:flex-1">
        <SearchBar
          defaultZip={defaultZip}
          defaultName={defaultName}
          defaultRadius={defaultRadius}
          defaultMode={defaultMode}
          className="w-full"
        />
      </div>
    </header>
  )
}
