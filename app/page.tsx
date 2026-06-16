import { SearchBar } from "@/components/search/SearchBar"
import { FoundingMemberCTA } from "@/components/founding/FoundingMemberCTA"

export default function HomePage() {
  return (
    <main className="flex lg:min-h-[calc(100vh-9rem)] min-h-[70vh] flex-col items-center justify-center px-4">
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="space-y-2">
          <h1 className="text-6xl font-bold tracking-tighter">frank.</h1>
          <p className="text-muted-foreground lg:text-xl ">
            Find California nursing homes you can trust.
          </p>
        </div>

        <SearchBar className="w-full"/>

        <p className="text-sm text-muted-foreground max-w-lg">
          Scores are based on publicly available CMS data.{" "}
          <a href="/how-we-score" className="underline underline-offset-2 hover:text-foreground">
            Learn how we score.
          </a>
        </p>
      </div>

      <div className="absolute lg:bottom-[10%] bottom-1/6 w-3/4 text-center lg:w-full">
        <FoundingMemberCTA />
      </div>
    </main>
  )
}
