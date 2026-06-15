import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t mt-auto">
      <div className="mx-auto max-w-5xl px-4 py-6 text-xs text-muted-foreground text-center">
        <p>
          All facility data is sourced from publicly available CMS datasets.{" "}
          <Link href="/how-we-score" className="underline underline-offset-2 hover:text-foreground">
            Learn how we score
          </Link>
          . frank. does not guarantee the accuracy or completeness of third-party data.
        </p>
        <p className="mt-2">© {new Date().getFullYear()} frank. All rights reserved.</p>
      </div>
    </footer>
  )
}
