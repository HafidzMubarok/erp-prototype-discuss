import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

/** One block of the dashboard: icon + title, a rule, an optional filter, then its cards. */
export function DashboardSection({
  icon,
  title,
  filter,
  level = "section",
  children,
}: {
  icon: React.ReactNode
  title: string
  filter?: React.ReactNode
  /** "sub" for a heading inside a section (Billing / Konversi Trial under Keuangan). */
  level?: "section" | "sub"
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
        <span className="flex size-6 items-center justify-center rounded-md border bg-card [&_svg]:size-3.5">{icon}</span>
        <h2 className={cn("font-semibold", level === "section" ? "text-base" : "text-sm")}>{title}</h2>
        <Separator className="hidden flex-1 sm:block" />
        {filter && <div className="ml-auto flex items-center gap-2 sm:ml-0">{filter}</div>}
      </div>
      {children}
    </section>
  )
}
