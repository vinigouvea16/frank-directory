import Link from "next/link"

export function Navigation() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-heading text-xl font-bold tracking-tight">
          frank.
        </Link>
        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <Link href="/how-we-score" className="hover:text-foreground transition-colors">
            How we score
          </Link>
        </nav>
      </div>
    </header>
  )
}
