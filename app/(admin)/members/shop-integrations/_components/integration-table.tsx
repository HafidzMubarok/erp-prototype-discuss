"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiSearchLine,
  RiSkipBackMiniLine,
  RiSkipForwardMiniLine,
} from "@remixicon/react"
import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatDate, formatNumber } from "@/lib/format"
import { MOCK_NOW } from "@/lib/mock/clock"
import {
  EXPIRING_DAYS,
  INTEGRATION_STATUS_LABEL,
  MARKETPLACES,
  SYNC_STALLED_DAYS,
  shopIntegrations,
  type IntegrationStatus,
  type MarketplaceKey,
  type MemberStatus,
  type ShopIntegration,
} from "@/lib/mock/shop-integrations"
import { cn } from "@/lib/utils"

const DAY_MS = 86_400_000
const WIB_MS = 7 * 3_600_000
const wibDay = (ms: number) => Math.floor((ms + WIB_MS) / DAY_MS)

/** WIB calendar days from MOCK_NOW to an ISO date or instant (negative when in the past). */
function daysFromNow(iso: string): number {
  const t = iso.length === 10 ? new Date(`${iso}T00:00:00+07:00`).getTime() : new Date(iso).getTime()
  return wibDay(t) - wibDay(MOCK_NOW.getTime())
}

function daysLeftText(item: ShopIntegration): string {
  const d = daysFromNow(item.expiresAt)
  if (d > 0) return `${d} hari lagi`
  if (d === 0) return item.status === "expired" ? "Expired hari ini" : "Hari ini"
  return `Lewat ${Math.abs(d)} hari`
}

function daysAgoText(iso: string): string {
  const d = -daysFromNow(iso)
  return d <= 0 ? "Hari ini" : `${d} hari lalu`
}

const statusTone: Record<IntegrationStatus, StatusTone> = { expired: "danger", expiring: "warning", "sync-stalled": "neutral" }
const memberTone: Record<MemberStatus, { tone: StatusTone; label: string }> = {
  active: { tone: "success", label: "Aktif" },
  inactive: { tone: "warning", label: "Tidak aktif" },
  expired: { tone: "danger", label: "Expired" },
}

const STATUS_TABS: { key: IntegrationStatus | "all"; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "expired", label: INTEGRATION_STATUS_LABEL.expired },
  { key: "expiring", label: INTEGRATION_STATUS_LABEL.expiring },
  { key: "sync-stalled", label: INTEGRATION_STATUS_LABEL["sync-stalled"] },
]

const PAGE_SIZES = [10, 25, 50]

function CountTabs<K extends string>({
  options,
  counts,
  value,
  onChange,
}: {
  options: { key: K; label: string }[]
  counts: Record<string, number>
  value: K
  onChange: (key: K) => void
}) {
  return (
    <div className="max-w-full overflow-x-auto">
      <Tabs value={value} onValueChange={(v) => onChange(v as K)}>
        <TabsList>
          {options.map((o) => (
            <TabsTrigger key={o.key} value={o.key} className="gap-1.5 px-2.5">
              {o.label}
              <span className="text-xs text-muted-foreground tabular-nums">{formatNumber(counts[o.key] ?? 0)}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}

/** Neutral marketplace mark: no logos, just the channel letter in a square. */
function MarketplaceMark({ marketplace }: { marketplace: MarketplaceKey }) {
  return (
    <div className="flex items-center gap-2 text-nowrap">
      <span className="flex size-6 items-center justify-center rounded-md bg-muted text-xs font-semibold">{marketplace}</span>
      <span className="text-xs text-muted-foreground">Marketplace {marketplace}</span>
    </div>
  )
}

/**
 * Integrasi Toko table: status tabs, marketplace tabs, search and rows per page (prototype behaviour: all
 * filtering happens on the mock list in the browser). Sorted by urgency, like the source.
 */
export function IntegrationTable({ initialStatus }: { initialStatus: IntegrationStatus | "all" }) {
  const [status, setStatus] = useState<IntegrationStatus | "all">(initialStatus)
  const [marketplace, setMarketplace] = useState<MarketplaceKey | "all">("all")
  const [search, setSearch] = useState("")
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)

  const sorted = useMemo(() => {
    const order: Record<IntegrationStatus, number> = { expired: 0, expiring: 1, "sync-stalled": 2 }
    return [...shopIntegrations].sort(
      (a, b) => order[a.status] - order[b.status] || a.expiresAt.localeCompare(b.expiresAt),
    )
  }, [])

  const q = search.trim().toLowerCase()
  const bySearch = sorted.filter(
    (r) => !q || r.memberName.toLowerCase().includes(q) || r.shopName.toLowerCase().includes(q),
  )
  // Status counts ignore the status tab, marketplace counts ignore the marketplace tab, like the source.
  const statusCounts: Record<string, number> = { all: 0 }
  const marketplaceCounts: Record<string, number> = { all: 0 }
  for (const r of bySearch) {
    if (marketplace === "all" || r.marketplace === marketplace) {
      statusCounts[r.status] = (statusCounts[r.status] ?? 0) + 1
      statusCounts.all++
    }
    if (status === "all" || r.status === status) {
      marketplaceCounts[r.marketplace] = (marketplaceCounts[r.marketplace] ?? 0) + 1
      marketplaceCounts.all++
    }
  }
  const rows = bySearch.filter(
    (r) => (status === "all" || r.status === status) && (marketplace === "all" || r.marketplace === marketplace),
  )
  const marketplaceOptions: { key: MarketplaceKey | "all"; label: string }[] = [
    { key: "all", label: "Semua" },
    ...MARKETPLACES.filter((m) => m.key === marketplace || marketplaceCounts[m.key]).map((m) => ({ key: m.key, label: m.label })),
  ]

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, totalPages)
  const pageRows = rows.slice((current - 1) * pageSize, current * pageSize)

  const reset = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v)
    setPage(1)
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Integrasi member berbayar dan trial aktif yang sudah expired, akan expired dalam {EXPIRING_DAYS} hari, atau tidak
        sinkron lebih dari {SYNC_STALLED_DAYS} hari.
      </p>

      <div className="flex flex-col gap-3">
        <CountTabs options={STATUS_TABS} counts={statusCounts} value={status} onChange={reset(setStatus)} />
        <CountTabs options={marketplaceOptions} counts={marketplaceCounts} value={marketplace} onChange={reset(setMarketplace)} />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative min-w-0 sm:w-64">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => reset(setSearch)(e.target.value)}
              placeholder="Cari member atau toko"
              aria-label="Cari member atau toko"
              className="bg-card pl-8"
            />
          </div>
          <Select
            items={PAGE_SIZES.map((n) => ({ value: String(n), label: `${n} baris` }))}
            value={String(pageSize)}
            onValueChange={(v) => v && reset(setPageSize)(Number(v))}
          >
            <SelectTrigger className="w-full bg-card sm:w-28" aria-label="Baris per halaman">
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
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border bg-card">
        <Table className="min-w-[960px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-12 text-center">No</TableHead>
              <TableHead>Member</TableHead>
              <TableHead>Toko</TableHead>
              <TableHead>Marketplace</TableHead>
              <TableHead>Status Integrasi</TableHead>
              <TableHead>Expired</TableHead>
              <TableHead>Sinkron Terakhir</TableHead>
              <TableHead>Paket</TableHead>
              <TableHead>Status Member</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                  Tidak ada integrasi yang cocok dengan filter.
                </TableCell>
              </TableRow>
            )}
            {pageRows.map((r, i) => (
              <TableRow key={r.id}>
                <TableCell className="text-center text-muted-foreground">{(current - 1) * pageSize + i + 1}</TableCell>
                <TableCell>
                  <Link href="/members/detail" className="text-nowrap font-medium underline-offset-4 hover:underline">
                    {r.memberName}
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col text-nowrap">
                    <span>{r.shopName}</span>
                    <span className="text-xs text-muted-foreground">ID {r.externalShopId}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <MarketplaceMark marketplace={r.marketplace} />
                </TableCell>
                <TableCell>
                  <StatusBadge tone={statusTone[r.status]}>{INTEGRATION_STATUS_LABEL[r.status]}</StatusBadge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col text-nowrap">
                    <span>{formatDate(r.expiresAt)}</span>
                    <span className={cn("text-xs", r.status === "expired" ? "text-destructive" : "text-muted-foreground")}>
                      {daysLeftText(r)}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  {r.lastSyncAt ? (
                    <div className="flex flex-col text-nowrap">
                      <span>{formatDate(r.lastSyncAt)}</span>
                      <span className={cn("text-xs", r.status === "sync-stalled" ? "text-destructive" : "text-muted-foreground")}>
                        {daysAgoText(r.lastSyncAt)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">Belum pernah</span>
                  )}
                </TableCell>
                <TableCell>{r.planName}</TableCell>
                <TableCell>
                  <StatusBadge tone={memberTone[r.memberStatus].tone}>{memberTone[r.memberStatus].label}</StatusBadge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          {formatNumber(rows.length)} integrasi · Halaman {current} dari {totalPages}
        </span>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="Halaman pertama" disabled={current <= 1} onClick={() => setPage(1)}>
            <RiSkipBackMiniLine />
          </Button>
          <Button variant="outline" size="icon" aria-label="Halaman sebelumnya" disabled={current <= 1} onClick={() => setPage(current - 1)}>
            <RiArrowLeftSLine />
          </Button>
          <Button variant="outline" size="icon" aria-label="Halaman berikutnya" disabled={current >= totalPages} onClick={() => setPage(current + 1)}>
            <RiArrowRightSLine />
          </Button>
          <Button variant="outline" size="icon" aria-label="Halaman terakhir" disabled={current >= totalPages} onClick={() => setPage(totalPages)}>
            <RiSkipForwardMiniLine />
          </Button>
        </div>
      </div>
    </div>
  )
}
