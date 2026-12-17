"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  RiArrowLeftDoubleLine,
  RiArrowLeftSLine,
  RiArrowRightDoubleLine,
  RiArrowRightSLine,
  RiPencilLine,
  RiSearchLine,
  RiStarFill,
} from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { StatusBadge } from "@/components/layout/status-badge"
import { formatNumber } from "@/lib/format"
import { MARKETPLACE_LABEL, type AppSource, type Marketplace, type MemberStatus } from "@/lib/mock/members"
import { cn } from "@/lib/utils"

const STATUS: Record<MemberStatus, { tone: "success" | "warning" | "danger"; label: string }> = {
  active: { tone: "success", label: "Aktif" },
  inactive: { tone: "warning", label: "Tidak aktif" },
  expired: { tone: "danger", label: "Expired" },
}

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  const { tone, label } = STATUS[status]
  return <StatusBadge tone={tone}>{label}</StatusBadge>
}

/** Marketplace A/B/C as small badges, or "Manual" when the member has no integration. */
export function IntegrationCell({ marketplaces }: { marketplaces: Marketplace[] }) {
  if (marketplaces.length === 0) return <Badge variant="secondary">Manual</Badge>
  return (
    <div className="flex flex-wrap gap-1">
      {marketplaces.map((m) => (
        <Badge key={m} variant="outline" title={MARKETPLACE_LABEL[m]}>
          {MARKETPLACE_LABEL[m]}
        </Badge>
      ))}
    </div>
  )
}

export function PlanBadge({ plan, className }: { plan: string; className?: string }) {
  return (
    <Badge variant="outline" className={cn("max-w-full truncate", className)}>
      {plan || "-"}
    </Badge>
  )
}

export function HighlightStar() {
  return <RiStarFill aria-label="Paket unggulan" className="size-3.5 shrink-0 text-highlight" />
}

export function memberDetailHref(id: string, source: AppSource = "currentApp") {
  return `/members/detail?source_id=${id}&source=${source}`
}
export function memberEditHref(id: string, source: AppSource = "currentApp") {
  return `/members/edit?source_id=${id}&source=${source}`
}

export function MemberLink({ id, source, children }: { id: string; source?: AppSource; children: React.ReactNode }) {
  return (
    <Link href={memberDetailHref(id, source)} className="font-medium underline-offset-4 hover:underline">
      {children}
    </Link>
  )
}

export function EditMemberButton({ id, source, label }: { id: string; source?: AppSource; label?: string }) {
  return (
    <Button variant="outline" size={label ? "sm" : "icon-sm"} nativeButton={false} render={<Link href={memberEditHref(id, source)} aria-label={label ?? "Edit member"} title="Edit member" />}>
      <RiPencilLine />
      {label}
    </Button>
  )
}

export type FilterOption = { key: string; label: string }

/** Row of filter pills with a count each. Scrolls sideways inside itself on a narrow screen. */
export function FilterTabs({
  options,
  value,
  onChange,
  counts,
  label,
}: {
  options: FilterOption[]
  value: string
  onChange: (key: string) => void
  counts: Record<string, number>
  label: string
}) {
  return (
    <div role="tablist" aria-label={label} className="flex max-w-full gap-1.5 overflow-x-auto pb-1">
      {options.map((option) => {
        const active = option.key === value
        return (
          <button
            key={option.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.key)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active ? "border-primary bg-primary text-primary-foreground" : "bg-card text-card-foreground hover:bg-muted",
            )}
          >
            {option.label}
            <span className={cn("rounded-full px-1.5 text-[0.7rem] font-semibold tabular-nums", active ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground")}>
              {formatNumber(counts[option.key] ?? 0)}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Titled row of filters (a caption plus its tabs) so several tab rows read as separate filters. */
export function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground">{title}</span>
      {children}
    </div>
  )
}

export function SearchBox({ value, onChange, placeholder = "Cari nama atau email..." }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return (
    <div className="relative min-w-0 flex-1 sm:max-w-72">
      <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label="Cari" className="pl-8" />
    </div>
  )
}

const PAGE_SIZES = [10, 25, 50]

export function RowsPerPage({ value, onChange }: { value: number; onChange: (size: number) => void }) {
  return (
    <Select value={String(value)} onValueChange={(v) => onChange(Number(v))} items={PAGE_SIZES.map((n) => ({ value: String(n), label: `${n} baris` }))}>
      <SelectTrigger aria-label="Baris per halaman" className="w-full sm:w-28">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {PAGE_SIZES.map((n) => (
          <SelectItem key={n} value={String(n)}>
            {n} baris
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function TablePager({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (page: number) => void }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(page, totalPages)
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1
  const to = Math.min(total, current * pageSize)
  return (
    <div className="flex flex-col items-center justify-between gap-2 border-t px-4 py-3 text-sm text-muted-foreground sm:flex-row">
      <span>
        Menampilkan {formatNumber(from)}–{formatNumber(to)} dari {formatNumber(total)} data
      </span>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon-sm" aria-label="Halaman pertama" disabled={current <= 1} onClick={() => onPage(1)}>
          <RiArrowLeftDoubleLine />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Halaman sebelumnya" disabled={current <= 1} onClick={() => onPage(current - 1)}>
          <RiArrowLeftSLine />
        </Button>
        <span className="px-2 tabular-nums">
          {current} / {totalPages}
        </span>
        <Button variant="outline" size="icon-sm" aria-label="Halaman berikutnya" disabled={current >= totalPages} onClick={() => onPage(current + 1)}>
          <RiArrowRightSLine />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Halaman terakhir" disabled={current >= totalPages} onClick={() => onPage(totalPages)}>
          <RiArrowRightDoubleLine />
        </Button>
      </div>
    </div>
  )
}

export type RouteTab = { href: string; label: string; exact?: boolean }

/** Tab links between sibling routes (Daftar / Kalender, Member Aktif / Trial). */
export function RouteTabs({ tabs }: { tabs: RouteTab[] }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Tampilan" className="flex max-w-full gap-1 overflow-x-auto border-b">
      {tabs.map((tab) => {
        const active = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href)
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-3 py-2 text-sm font-medium transition-colors",
              active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function EmptyRows({ colSpan, text = "Tidak ada member yang cocok dengan filter." }: { colSpan: number; text?: string }) {
  return (
    <tr>
      <td colSpan={colSpan} className="h-40 text-center text-sm text-muted-foreground">
        {text}
      </td>
    </tr>
  )
}

/** Free text cell: edits stay in local state (prototype, nothing is saved). */
export function FreeTextCell({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <Input defaultValue={value} onBlur={(e) => e.target.value !== value && onChange(e.target.value)} placeholder={placeholder} className="h-8 min-w-40 text-xs md:text-xs" />
}

/** Compact select used inside table cells. */
export function InlineSelect({
  value,
  options,
  onChange,
  placeholder = "Pilih",
  className,
}: {
  value: string
  options: { key: string; label: string }[]
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <Select value={value || null} onValueChange={(v) => onChange(v ?? "")} items={options.map((o) => ({ value: o.key, label: o.label }))}>
      <SelectTrigger size="sm" aria-label={placeholder} className={cn("min-w-28", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.key} value={o.key}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
