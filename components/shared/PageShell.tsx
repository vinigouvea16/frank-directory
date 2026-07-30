import { cn } from "@/lib/utils"

interface PageShellProps {
  children: React.ReactNode
  /** Indent content past the wordmark rail (desktop only). Pass false for
   *  elements that own the rail space themselves, like the search header. */
  rail?: boolean
  className?: string
}

// The shared page frame: outer container (width cap + edge padding) plus the
// left rail defined by --page-rail in globals.css. Every left-aligned page and
// the footer render through this so their left edges can never drift apart.
export function PageShell({ children, rail = true, className }: PageShellProps) {
  return (
    <div className="mx-auto w-full max-w-360 2xl:max-w-none 2xl:mx-0 px-4 2xl:px-8">
      <div className={cn(rail && "xl:pl-(--page-rail)", className)}>{children}</div>
    </div>
  )
}
