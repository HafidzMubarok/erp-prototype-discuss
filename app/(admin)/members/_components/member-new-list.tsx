"use client"

import { useMemo, useState } from "react"
import { RiStarFill, RiStarLine } from "@remixicon/react"

import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  addDays,
  CHAT_OPTIONS,
  countBy,
  DEVICE_OPTIONS,
  dayDiff,
  formatDay,
  isHighlightedPlan,
  isNewMember,
  MOCK_TODAY,
  members,
  statusOf,
  SUBSCRIPTION_LABEL,
  type Member,
} from "@/lib/mock/members"
import {
  EmptyRows,
  FilterGroup,
  FilterTabs,
  FreeTextCell,
  HighlightStar,
  InlineSelect,
  IntegrationCell,
  MemberLink,
  MemberStatusBadge,
  RowsPerPage,
  SearchBox,
  TablePager,
} from "./member-ui"
import { useProtoToast } from "./proto-toast"
import { useUrlFilters } from "./use-url-filters"

const DEFAULTS = { search: "", status: "all", type: "all", training: "all", integration: "all", scanDays: 14, page: 1, pageSize: 10 }

const STATUS_OPTIONS = [
  { key: "all", label: "Semua" },
  { key: "active", label: "Aktif" },
  { key: "inactive", label: "Tidak aktif" },
]
const TYPE_OPTIONS = [
  { key: "all", label: "Semua" },
  { key: "BULANAN", label: "Bulanan" },
  { key: "TAHUNAN", label: "Tahunan" },
  { key: "EMPTY", label: "Belum dipilih" },
]
const TRAINING_OPTIONS = [
  { key: "all", label: "Semua" },
  { key: "untrained", label: "Belum Training" },
  { key: "trained", label: "Sudah Training" },
]
const INTEGRATION_OPTIONS = [
  { key: "all", label: "Semua" },
  { key: "integrated", label: "Sudah Integrasi" },
  { key: "marketplaceA", label: "Marketplace A" },
  { key: "marketplaceB", label: "Marketplace B" },
  { key: "marketplaceC", label: "Marketplace C" },
  { key: "manual", label: "Manual" },
]
const SCAN_DAY_OPTIONS = [7, 14, 30]

type Edits = Record<string, Partial<Pick<Member, "nextAction" | "chat" | "device" | "isTrained" | "conversionDate">>>

const stickyNo = "md:sticky md:left-0 md:z-10 md:bg-card"
const stickyName = "md:sticky md:left-12 md:z-10 md:bg-card md:shadow-[1px_0_0_var(--border)]"

export function MemberNewList() {
  const { values, update } = useUrlFilters(DEFAULTS)
  const { notify, toaster } = useProtoToast()
  const [edits, setEdits] = useState<Edits>({})
  const [pinned, setPinned] = useState<string[]>([])

  const base = useMemo(() => members.filter(isNewMember).map((m) => ({ ...m, ...edits[m.id] })), [edits])

  const statusCounts = countBy(base, (m) => statusOf(m))
  const typeCounts = countBy(base, (m) => m.subscriptionType ?? "EMPTY")
  const trainingCounts = countBy(base, (m) => (m.isTrained ? "trained" : "untrained"))
  const integrationCounts: Record<string, number> = {
    integrated: base.filter((m) => m.integrated.length > 0).length,
    manual: base.filter((m) => m.integrated.length === 0).length,
    marketplaceA: base.filter((m) => m.integrated.includes("marketplaceA")).length,
    marketplaceB: base.filter((m) => m.integrated.includes("marketplaceB")).length,
    marketplaceC: base.filter((m) => m.integrated.includes("marketplaceC")).length,
    all: base.length,
  }

  const filtered = useMemo(() => {
    const q = values.search.trim().toLowerCase()
    const rows = base.filter((m) => {
      const status = statusOf(m)
      if (values.status !== "all" && status !== values.status) return false
      if (values.type !== "all" && (m.subscriptionType ?? "EMPTY") !== values.type) return false
      if (values.training !== "all" && (values.training === "trained") !== m.isTrained) return false
      if (values.integration === "integrated" && m.integrated.length === 0) return false
      if (values.integration === "manual" && m.integrated.length > 0) return false
      if (values.integration.startsWith("marketplace") && !m.integrated.includes(values.integration as never)) return false
      if (q && !`${m.name} ${m.email}`.toLowerCase().includes(q)) return false
      return true
    })
    // Pinned members first, then the newest registrations.
    return rows.sort((a, b) => Number(pinned.includes(b.id)) - Number(pinned.includes(a.id)) || a.createdAt.localeCompare(b.createdAt) * -1)
  }, [base, values, pinned])

  const pageRows = filtered.slice((values.page - 1) * values.pageSize, values.page * values.pageSize)
  const scanDates = Array.from({ length: values.scanDays }, (_, i) => addDays(MOCK_TODAY, i - (values.scanDays - 1)))

  const edit = (id: string, patch: Edits[string]) => {
    setEdits((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }))
    notify("Tersimpan di tampilan ini saja (prototipe, tidak ada data yang dikirim).")
  }

  return (
    <PageContainer>
      <PageHeader title="Member Baru" description="Member berbayar yang mendaftar dalam 30 hari terakhir dan perlu dipandu: training, integrasi, dan aktivitas scan harian." />

      <Card className="gap-0 py-0">
        <div className="flex flex-col gap-3 p-4">
          <div className="grid gap-3 lg:grid-cols-2">
            <FilterGroup title="Status">
              <FilterTabs label="Status" options={STATUS_OPTIONS} value={values.status} onChange={(v) => update({ status: v })} counts={{ ...statusCounts, all: base.length }} />
            </FilterGroup>
            <FilterGroup title="Tipe langganan">
              <FilterTabs label="Tipe langganan" options={TYPE_OPTIONS} value={values.type} onChange={(v) => update({ type: v })} counts={{ ...typeCounts, all: base.length }} />
            </FilterGroup>
            <FilterGroup title="Training">
              <FilterTabs label="Training" options={TRAINING_OPTIONS} value={values.training} onChange={(v) => update({ training: v })} counts={{ ...trainingCounts, all: base.length }} />
            </FilterGroup>
            <FilterGroup title="Status integrasi">
              <FilterTabs label="Status integrasi" options={INTEGRATION_OPTIONS} value={values.integration} onChange={(v) => update({ integration: v })} counts={integrationCounts} />
            </FilterGroup>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchBox value={values.search} onChange={(v) => update({ search: v })} />
            <div className="flex gap-2 sm:ml-auto">
              <Select value={String(values.scanDays)} onValueChange={(v) => update({ scanDays: Number(v) })} items={SCAN_DAY_OPTIONS.map((n) => ({ value: String(n), label: `${n} hari` }))}>
                <SelectTrigger aria-label="Periode scan" className="w-full sm:w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SCAN_DAY_OPTIONS.map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} hari
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <RowsPerPage value={values.pageSize} onChange={(size) => update({ pageSize: size })} />
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className={cn("w-12 text-center", stickyNo)}>No</TableHead>
              <TableHead className={cn("min-w-52", stickyName)}>Member</TableHead>
              <TableHead>Tipe</TableHead>
              <TableHead>Mulai Scan</TableHead>
              <TableHead>Hari ke-</TableHead>
              <TableHead>Integrasi</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Next Action</TableHead>
              <TableHead>Chat</TableHead>
              <TableHead>Training</TableHead>
              <TableHead>Tanggal Konversi</TableHead>
              <TableHead>Device</TableHead>
              {scanDates.map((d) => (
                <TableHead key={d} className="text-center">
                  {d.slice(8)}/{d.slice(5, 7)}
                </TableHead>
              ))}
              <TableHead>Jumlah Tidak Scan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.length === 0 && <EmptyRows colSpan={13 + scanDates.length} />}
            {pageRows.map((m, index) => {
              const isPinned = pinned.includes(m.id)
              const idle = m.lastScan ? dayDiff(m.lastScan) : null
              return (
                <TableRow key={m.id}>
                  <TableCell className={cn("text-center", stickyNo)}>{(values.page - 1) * values.pageSize + index + 1}</TableCell>
                  <TableCell className={stickyName}>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-pressed={isPinned}
                        aria-label={isPinned ? "Lepas sematan" : "Sematkan di atas"}
                        title={isPinned ? "Lepas sematan" : "Sematkan di atas"}
                        onClick={() => setPinned((prev) => (isPinned ? prev.filter((id) => id !== m.id) : [...prev, m.id]))}
                        className="shrink-0 text-muted-foreground hover:text-foreground"
                      >
                        {isPinned ? <RiStarFill className="size-4 text-highlight" /> : <RiStarLine className="size-4" />}
                      </button>
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <MemberLink id={m.id} source={m.source}>
                            {m.name}
                          </MemberLink>
                          {isHighlightedPlan(m.plan) && <HighlightStar />}
                        </div>
                        <span className="text-xs text-muted-foreground">{m.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{m.subscriptionType ? SUBSCRIPTION_LABEL[m.subscriptionType] : "-"}</TableCell>
                  <TableCell>{m.firstScanDate ? formatDay(m.firstScanDate) : "Belum scan"}</TableCell>
                  <TableCell className="whitespace-nowrap">Hari ke-{dayDiff(m.createdAt) + 1}</TableCell>
                  <TableCell>
                    <IntegrationCell marketplaces={m.integrated} />
                  </TableCell>
                  <TableCell>
                    <MemberStatusBadge status={statusOf(m)} />
                  </TableCell>
                  <TableCell>
                    <FreeTextCell value={m.nextAction} onChange={(v) => edit(m.id, { nextAction: v })} placeholder="Tulis next action..." />
                  </TableCell>
                  <TableCell>
                    <InlineSelect value={m.chat} options={CHAT_OPTIONS.map((c) => ({ key: c, label: c }))} onChange={(v) => edit(m.id, { chat: v })} placeholder="Chat" className="min-w-20" />
                  </TableCell>
                  <TableCell>
                    <label className="flex items-center gap-2 text-xs">
                      <Switch checked={m.isTrained} onCheckedChange={(v) => edit(m.id, { isTrained: v })} aria-label={`Training ${m.name}`} />
                      {m.isTrained ? "Sudah" : "Belum"}
                    </label>
                  </TableCell>
                  <TableCell>
                    <Input
                      type="date"
                      value={m.conversionDate}
                      max={MOCK_TODAY}
                      onChange={(e) => edit(m.id, { conversionDate: e.target.value })}
                      aria-label={`Tanggal konversi ${m.name}`}
                      className="h-8 w-36 text-xs md:text-xs"
                    />
                  </TableCell>
                  <TableCell>
                    <InlineSelect value={m.device} options={DEVICE_OPTIONS.map((c) => ({ key: c, label: c }))} onChange={(v) => edit(m.id, { device: v })} placeholder="Device" className="min-w-20" />
                  </TableCell>
                  {scanDates.map((d) => {
                    const count = m.dailyScans[29 - dayDiff(d)] ?? 0
                    return (
                      <TableCell key={d} className="text-center">
                        <span className={cn("inline-block min-w-8 rounded-lg px-1.5 py-0.5 tabular-nums", count === 0 && "bg-destructive/10 text-destructive")}>{count}</span>
                      </TableCell>
                    )
                  })}
                  <TableCell className="whitespace-nowrap">{idle === null ? "Belum scan" : `${idle} hari`}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
        <TablePager page={values.page} pageSize={values.pageSize} total={filtered.length} onPage={(page) => update({ page })} />
      </Card>
      {toaster}
    </PageContainer>
  )
}
