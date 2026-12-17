"use client"

import { useMemo, useState } from "react"
import { RiInformationLine, RiSearchLine, RiStarFill } from "@remixicon/react"

import { Input } from "@/components/ui/input"
import { PageContainer } from "@/components/layout/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate, formatNumber } from "@/lib/format"
import {
  HISTORY_ACTIONS,
  PLAN_NAMES,
  SCAN_DAYS,
  scanColumnDay,
  TRIAL_WINDOW_DAYS,
  trialDay,
  trialMembers,
  trialStatus,
  type HistoryActionKey,
  type TrialMember,
} from "@/lib/mock/trial"
import { OptionSelect } from "../../../marketing/_components/kit/option-select"
import { PageSizeSelect, Pager } from "../../../marketing/_components/kit/pager"
import { ProtoToastProvider } from "../../../marketing/_components/kit/proto-toast"
import { TabFilter } from "../../../marketing/_components/kit/tab-filter"
import {
  HistoryActionSelect,
  MemberNotes,
  PinButton,
  ReasonBadges,
  TrialHeader,
  TrialStatusBadge,
  usePinnedTrial,
  useUrlFilters,
} from "./trial-shared"

const DEFAULTS = { status: "all", historyAction: "all", plan: "all" }
const HISTORY_KEYS = new Set<string>(["all", "kosong", ...HISTORY_ACTIONS.map((a) => a.key)])
const STATUS_KEYS = new Set(["all", "active", "inactive", "expired"])
const SCAN_PERIODS = [
  { value: "7", label: "7 hari" },
  { value: "14", label: "14 hari" },
  { value: "30", label: "30 hari" },
]

function historyMatches(member: TrialMember, key: string) {
  if (key === "all") return true
  if (key === "kosong") return member.historyAction === null
  return member.historyAction === key
}

export function TrialMonitoring() {
  return (
    <ProtoToastProvider>
      <MonitoringContent />
    </ProtoToastProvider>
  )
}

function MonitoringContent() {
  const { values, setValues } = useUrlFilters(DEFAULTS)
  // An unknown value in a shared link falls back to "all".
  const status = STATUS_KEYS.has(values.status) ? values.status : "all"
  const historyAction = HISTORY_KEYS.has(values.historyAction) ? values.historyAction : "all"
  const plan = values.plan === "all" || (PLAN_NAMES as string[]).includes(values.plan) ? values.plan : "all"

  const [members, setMembers] = useState<TrialMember[]>(trialMembers)
  const [search, setSearch] = useState("")
  const [scanDays, setScanDays] = useState("7")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const { pinned, toggle } = usePinnedTrial()

  const update = (id: string, patch: Partial<TrialMember>) =>
    setMembers((current) => current.map((m) => (m.id === id ? { ...m, ...patch } : m)))

  const withStatus = useMemo(() => members.map((m) => ({ m, status: trialStatus(m) })), [members])
  const query = search.trim().toLowerCase()

  const base = (skip?: "status" | "history" | "plan") =>
    withStatus.filter(
      ({ m, status: st }) =>
        (!query || m.name.toLowerCase().includes(query) || m.email.toLowerCase().includes(query)) &&
        (skip === "status" || status === "all" || st === status) &&
        (skip === "history" || historyMatches(m, historyAction)) &&
        (skip === "plan" || plan === "all" || m.planName === plan),
    )

  const statusCounts = useMemo(() => {
    const list = base("status")
    return { all: list.length, active: list.filter((x) => x.status === "active").length, inactive: list.filter((x) => x.status === "inactive").length, expired: list.filter((x) => x.status === "expired").length }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withStatus, query, historyAction, plan])

  const historyCounts = useMemo(() => {
    const list = base("history")
    const counts: Record<string, number> = { all: list.length, kosong: list.filter((x) => x.m.historyAction === null).length }
    for (const a of HISTORY_ACTIONS) counts[a.key] = list.filter((x) => x.m.historyAction === a.key).length
    return counts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withStatus, query, status, plan])

  const planCounts = useMemo(() => {
    const list = base("plan")
    const counts: Record<string, number> = { all: list.length }
    for (const p of PLAN_NAMES) counts[p] = list.filter((x) => x.m.planName === p).length
    return counts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withStatus, query, status, historyAction])

  const filtered = useMemo(() => {
    const list = base()
    // Pinned members first, otherwise the registration order.
    return [...list].sort((a, b) => Number(pinned.includes(b.m.id)) - Number(pinned.includes(a.m.id)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withStatus, query, status, historyAction, plan, pinned])

  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const days = Number(scanDays)
  const scanColumns = Array.from({ length: days }, (_, i) => SCAN_DAYS - days + i)

  const change = (patch: Partial<typeof DEFAULTS>) => {
    setValues(patch)
    setPage(1)
  }

  return (
    <PageContainer>
      <TrialHeader description="Pantau member trial: aktivitas scan harian, status, dan tindak lanjut tim sales (data contoh, perubahan tidak disimpan)." />

      <p className="-mt-2 flex items-start gap-2 text-sm text-muted-foreground">
        <RiInformationLine className="mt-0.5 size-4 shrink-0" />
        Hanya menampilkan member trial yang terdaftar dalam {TRIAL_WINDOW_DAYS} hari terakhir (dihitung mundur dari hari ini), bukan per bulan.
      </p>

      <div className="flex flex-col gap-3">
        <TabFilter
          label="Status"
          value={status}
          onChange={(v) => change({ status: v })}
          options={[
            { key: "all", label: "Semua", count: statusCounts.all },
            { key: "active", label: "Aktif", count: statusCounts.active },
            { key: "inactive", label: "Tidak aktif", count: statusCounts.inactive },
            { key: "expired", label: "Expired", count: statusCounts.expired },
          ]}
        />
        <TabFilter
          label="History action"
          value={historyAction}
          onChange={(v) => change({ historyAction: v })}
          options={[
            { key: "all", label: "Semua", count: historyCounts.all },
            ...HISTORY_ACTIONS.map((a) => ({ key: a.key, label: a.label, count: historyCounts[a.key] })),
            { key: "kosong", label: "Belum Diisi", count: historyCounts.kosong },
          ]}
        />
        <TabFilter
          label="Paket"
          value={plan}
          onChange={(v) => change({ plan: v })}
          options={[{ key: "all", label: "Semua paket", count: planCounts.all }, ...PLAN_NAMES.map((p) => ({ key: p, label: p, count: planCounts[p] }))]}
        />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1 sm:max-w-72">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Cari member trial"
              placeholder="Cari nama atau email"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="bg-card pl-8"
            />
          </div>
          <div className="flex items-center gap-2 sm:ml-auto">
            <OptionSelect ariaLabel="Periode scan" value={scanDays} onChange={setScanDays} options={SCAN_PERIODS.map((p) => ({ ...p, label: `Periode scan: ${p.label}` }))} className="w-full sm:w-48" />
            <PageSizeSelect value={pageSize} onChange={(n) => { setPageSize(n); setPage(1) }} className="w-32 shrink-0" />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10 text-center">No</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Hari ke-</TableHead>
                <TableHead>Paket</TableHead>
                <TableHead>Alasan</TableHead>
                {scanColumns.map((i) => (
                  <TableHead key={i} className="px-1.5 text-center text-xs tabular-nums" title={formatDate(scanColumnDay(i))}>
                    {scanColumnDay(i).slice(8)}/{scanColumnDay(i).slice(5, 7)}
                  </TableHead>
                ))}
                <TableHead>Expired</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>History action</TableHead>
                <TableHead>Next action</TableHead>
                <TableHead>Catatan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={14 + days} className="py-10 text-center text-muted-foreground">
                    Tidak ada member trial yang cocok dengan filter.
                  </TableCell>
                </TableRow>
              )}
              {rows.map(({ m, status: st }, index) => (
                <TableRow key={m.id}>
                  <TableCell className="text-center text-muted-foreground tabular-nums">{(page - 1) * pageSize + index + 1}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 whitespace-nowrap">
                      <PinButton pinned={pinned.includes(m.id)} name={m.name} onToggle={() => toggle(m.id)} />
                      <span className="font-medium">{m.name}</span>
                      {m.highlightedPlan && <RiStarFill className="size-3.5 text-highlight" aria-label="Paket unggulan" />}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{m.email}</TableCell>
                  <TableCell className="whitespace-nowrap">Hari ke-{trialDay(m)}</TableCell>
                  <TableCell>{m.planName}</TableCell>
                  <TableCell className="min-w-28">
                    <ReasonBadges reasons={m.reasons} />
                  </TableCell>
                  {scanColumns.map((i) => (
                    <TableCell key={i} className="px-1.5 text-center tabular-nums">
                      {m.scans[i] > 0 ? formatNumber(m.scans[i]) : <span className="text-muted-foreground/60">-</span>}
                    </TableCell>
                  ))}
                  <TableCell className="whitespace-nowrap">{formatDate(m.expiredAt)}</TableCell>
                  <TableCell>
                    <TrialStatusBadge status={st} />
                  </TableCell>
                  <TableCell>
                    <HistoryActionSelect value={m.historyAction} label={`History action ${m.name}`} onChange={(v: HistoryActionKey | null) => update(m.id, { historyAction: v })} />
                  </TableCell>
                  <TableCell>
                    <HistoryActionSelect value={m.nextAction} label={`Next action ${m.name}`} onChange={(v: HistoryActionKey | null) => update(m.id, { nextAction: v })} />
                  </TableCell>
                  <TableCell>
                    <MemberNotes id={m.id} name={m.name} value={m.notes} onSave={(notes) => update(m.id, { notes })} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Pager page={page} pageSize={pageSize} total={filtered.length} onPage={setPage} />
      </div>
    </PageContainer>
  )
}
