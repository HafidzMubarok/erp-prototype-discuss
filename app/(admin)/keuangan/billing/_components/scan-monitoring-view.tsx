"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { RiPencilLine, RiPushpin2Fill, RiPushpin2Line } from "@remixicon/react"

import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate } from "@/lib/format"
import {
  MEMBER_STATUS_LABEL,
  SOURCE_LABEL,
  SUBSCRIPTION_LABEL,
  getScanMonitoringRows,
  type MemberSource,
  type MemberStatus,
  type ScanMonitoringRow,
  type SubscriptionType,
} from "@/lib/mock/billing"
import { cn } from "@/lib/utils"
import { FilterSelect } from "../../_components/filter-select"
import { EmptyCell, TableCard } from "../../_components/invoice-parts"
import { EmptyRows, RowsPerPageSelect, SearchInput, TablePagination, Toolbar, usePaging } from "../../_components/table-parts"

const statusTone: Record<MemberStatus, StatusTone> = { active: "success", inactive: "warning", expired: "danger" }
const scanDayItems = [
  { value: "7", label: "7 Hari" },
  { value: "14", label: "14 Hari" },
  { value: "30", label: "30 Hari" },
]

/** `2026-12-17` → `17/12`. */
const shortDate = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`

/** Segmented filter whose options carry the number of rows they would show. */
function CountTabs<T extends string>({
  label,
  options,
  value,
  onChange,
  counts,
}: {
  label: string
  options: { value: T | "all"; label: string }[]
  value: T | "all"
  onChange: (value: T | "all") => void
  counts: Record<string, number>
}) {
  return (
    <div role="group" aria-label={label} className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <div className="inline-flex min-w-full gap-1 rounded-lg bg-muted p-[3px] md:min-w-0">
        {options.map((option) => {
          const active = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1 text-sm font-medium whitespace-nowrap transition-colors md:flex-none",
                active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
              <span className="rounded-full bg-foreground/10 px-1.5 text-xs tabular-nums">{counts[option.value] ?? 0}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Billing › Monitoring Scan: paying members with their scans per day, to spot who stopped using the
 * product before their subscription ends. Pins (kept first) and notes live in component state.
 */
export function ScanMonitoringView() {
  const [rows, setRows] = useState<ScanMonitoringRow[]>(() => getScanMonitoringRows())
  const [pinned, setPinned] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<MemberStatus | "all">("all")
  const [type, setType] = useState<SubscriptionType | "all">("all")
  const [source, setSource] = useState<MemberSource | "all">("all")
  const [scanDays, setScanDays] = useState("7")
  const [expFrom, setExpFrom] = useState("")
  const [expTo, setExpTo] = useState("")

  const base = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter((r) => {
      if (q && !`${r.name} ${r.email}`.toLowerCase().includes(q)) return false
      if (expFrom && (!r.expiredAt || r.expiredAt < expFrom)) return false
      if (expTo && (!r.expiredAt || r.expiredAt > expTo)) return false
      return true
    })
  }, [rows, search, expFrom, expTo])

  // Each group's counts respect the other groups' filters, like the source's tab counts.
  const count = <K extends string>(pick: (r: ScanMonitoringRow) => K, others: (r: ScanMonitoringRow) => boolean) => {
    const out: Record<string, number> = { all: 0 }
    for (const r of base.filter(others)) {
      out.all++
      out[pick(r)] = (out[pick(r)] ?? 0) + 1
    }
    return out
  }
  const statusCounts = count((r) => r.status, (r) => (type === "all" || r.subscriptionType === type) && (source === "all" || r.source === source))
  const typeCounts = count((r) => r.subscriptionType, (r) => (status === "all" || r.status === status) && (source === "all" || r.source === source))
  const sourceCounts = count((r) => r.source, (r) => (status === "all" || r.status === status) && (type === "all" || r.subscriptionType === type))

  const filtered = useMemo(
    () =>
      base
        .filter((r) => (status === "all" || r.status === status) && (type === "all" || r.subscriptionType === type) && (source === "all" || r.source === source))
        .sort((a, b) => Number(pinned.has(b.id)) - Number(pinned.has(a.id))),
    [base, status, type, source, pinned],
  )
  const paging = usePaging(filtered)
  const days = Number(scanDays)
  const dates = rows[0].dailyScans.slice(-days).map((d) => d.date)

  const reset = <T,>(set: (v: T) => void) => (v: T) => (set(v), paging.setPage(1))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
        <CountTabs
          label="Status"
          options={[{ value: "all", label: "Semua" }, ...(["active", "inactive", "expired"] as const).map((v) => ({ value: v, label: MEMBER_STATUS_LABEL[v] }))]}
          value={status}
          onChange={reset(setStatus)}
          counts={statusCounts}
        />
        <CountTabs
          label="Tipe langganan"
          options={[{ value: "all", label: "Semua tipe" }, ...(["bulanan", "tahunan"] as const).map((v) => ({ value: v, label: SUBSCRIPTION_LABEL[v] }))]}
          value={type}
          onChange={reset(setType)}
          counts={typeCounts}
        />
        <CountTabs
          label="Aplikasi"
          options={[{ value: "all", label: "Semua aplikasi" }, ...(["legacyApp", "currentApp"] as const).map((v) => ({ value: v, label: SOURCE_LABEL[v] }))]}
          value={source}
          onChange={reset(setSource)}
          counts={sourceCounts}
        />
      </div>

      <Toolbar>
        <SearchInput value={search} onChange={reset(setSearch)} placeholder="Cari nama atau email..." />
        <div className="flex items-center gap-1.5">
          <Input type="date" value={expFrom} onChange={(e) => reset(setExpFrom)(e.target.value)} className="bg-card md:w-36" aria-label="Expired dari" />
          <span className="text-muted-foreground">–</span>
          <Input type="date" value={expTo} onChange={(e) => reset(setExpTo)(e.target.value)} className="bg-card md:w-36" aria-label="Expired sampai" />
        </div>
        <div className="grid grid-cols-2 gap-2 md:ml-auto md:flex">
          <FilterSelect items={scanDayItems} value={scanDays} onChange={setScanDays} label="Periode scan" className="md:min-w-28" />
          <RowsPerPageSelect value={paging.pageSize} onChange={paging.setPageSize} />
        </div>
      </Toolbar>

      <TableCard>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10 text-center">No</TableHead>
              <TableHead className="sticky left-0 z-10 bg-card">Nama</TableHead>
              <TableHead>Aplikasi</TableHead>
              <TableHead>Tipe</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Expired</TableHead>
              {dates.map((d) => (
                <TableHead key={d} className="text-center">
                  {shortDate(d)}
                </TableHead>
              ))}
              <TableHead>Catatan</TableHead>
              <TableHead className="text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paging.pageRows.length === 0 && <EmptyRows colSpan={8 + dates.length}>Tidak ada member untuk filter ini.</EmptyRows>}
            {paging.pageRows.map((row, index) => {
              const isPinned = pinned.has(row.id)
              return (
                <TableRow key={row.id}>
                  <TableCell className="text-center text-muted-foreground">{paging.offset + index + 1}</TableCell>
                  <TableCell className="sticky left-0 z-10 bg-card">
                    <div className="flex min-w-44 items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={isPinned ? `Lepas sematan ${row.name}` : `Sematkan ${row.name}`}
                        aria-pressed={isPinned}
                        onClick={() =>
                          setPinned((s) => {
                            const next = new Set(s)
                            if (next.has(row.id)) next.delete(row.id)
                            else next.add(row.id)
                            return next
                          })
                        }
                      >
                        {isPinned ? <RiPushpin2Fill /> : <RiPushpin2Line />}
                      </Button>
                      <div className="flex flex-col">
                        <span className="flex items-center gap-1.5 text-sm font-medium whitespace-nowrap">
                          {row.name}
                          {row.isNew && <Badge variant="secondary">Baru</Badge>}
                        </span>
                        <span className="text-xs text-muted-foreground">{row.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{SOURCE_LABEL[row.source]}</TableCell>
                  <TableCell>{SUBSCRIPTION_LABEL[row.subscriptionType]}</TableCell>
                  <TableCell>
                    <StatusBadge tone={statusTone[row.status]}>{MEMBER_STATUS_LABEL[row.status]}</StatusBadge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{row.expiredAt ? formatDate(row.expiredAt) : EmptyCell}</TableCell>
                  {row.dailyScans.slice(-days).map((d) => (
                    <TableCell key={d.date} className="p-1 text-center">
                      <div className={cn("min-w-9 rounded-xl p-1 tabular-nums", d.count === 0 && "bg-destructive/10")}>{d.count}</div>
                    </TableCell>
                  ))}
                  <TableCell>
                    <Input
                      value={row.notes}
                      onChange={(e) => setRows((all) => all.map((r) => (r.id === row.id ? { ...r, notes: e.target.value } : r)))}
                      placeholder="Tulis catatan..."
                      aria-label={`Catatan ${row.name}`}
                      className="h-7 w-44 border-transparent bg-transparent hover:border-input focus-visible:border-ring"
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="outline" size="icon" className="bg-card" title="Edit member" aria-label={`Edit member ${row.name}`} render={<Link href="/members/edit" />} nativeButton={false}>
                      <RiPencilLine />
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
        <TablePagination paging={paging} unit="member" />
      </TableCard>
    </div>
  )
}
