import { SiteHeader } from "@/components/shared/SiteHeader"

// Pages in this group get the wordmark site header.
// `/` and `/search` live outside it and render their own chrome
// (bare hero on /, SearchHeader with the inline search bar on /search).
export default function ChromeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  )
}
