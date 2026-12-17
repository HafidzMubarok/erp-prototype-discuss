import Link from "next/link"

import { cn } from "@/lib/utils"
import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"

/**
 * Summary card used on the dashboard (and meant for the finance screens): label, big figure,
 * small line under it.
 *
 * - `tone="default"`: card surface with a neutral top rule.
 * - `tone="primary"`: solid near-black (near-white in dark mode), for the "Total" card of a row.
 * - `tone="highlight"`: solid amber, the theme's single accent; use for at most one card per section.
 * - `status`: the label is shown as a status badge instead of plain text (the only place status
 *   colours appear), for cards whose label is itself a status (Aktif, Expired, Lost, ...).
 */
export type StatCardTone = "default" | "primary" | "highlight"

export function StatCard({
  label,
  value,
  subLabel,
  tone = "default",
  status,
  icon,
  href,
  size = "count",
}: {
  label: string
  value: React.ReactNode
  subLabel?: React.ReactNode
  tone?: StatCardTone
  status?: StatusTone
  icon?: React.ReactNode
  href?: string
  /** "count" = large integer, "money" = Rupiah amount (smaller type so it fits). */
  size?: "count" | "money"
}) {
  const solid = tone !== "default"
  const className = cn(
    "group/stat flex min-w-0 flex-col gap-1.5 rounded-lg border p-3.5 text-left transition duration-200",
    tone === "default" && "border-t-3 border-t-foreground/20 bg-card text-card-foreground",
    tone === "primary" && "border-primary bg-primary text-primary-foreground",
    tone === "highlight" && "border-highlight bg-highlight text-highlight-foreground",
    href && "outline-none hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50",
  )
  const muted = solid ? "opacity-75" : "text-muted-foreground"

  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        {status ? (
          <StatusBadge tone={status} className={cn("text-sm", solid && "bg-background/90")}>
            {label}
          </StatusBadge>
        ) : (
          <span className={cn("line-clamp-2 text-sm font-semibold", muted)}>{label}</span>
        )}
        {icon && <span className="shrink-0 [&_svg]:size-4">{icon}</span>}
      </div>
      <div className={cn("font-bold leading-tight tabular-nums", size === "count" ? "text-3xl" : "text-lg")}>{value}</div>
      {subLabel && <div className={cn("text-xs", muted)}>{subLabel}</div>}
    </>
  )

  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  )
}

/** Responsive grid for {@link StatCard}s: 2 columns on phones for counts, 1 for money. */
export function StatGrid({ size = "count", children }: { size?: "count" | "money"; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "grid gap-3",
        size === "count" ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6",
      )}
    >
      {children}
    </div>
  )
}
