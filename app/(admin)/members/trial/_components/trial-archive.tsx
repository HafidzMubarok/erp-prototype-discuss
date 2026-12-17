"use client"

import { useMemo, useState } from "react"
import { RiSearchLine } from "@remixicon/react"

import { Input } from "@/components/ui/input"
import { PageContainer } from "@/components/layout/page-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate, formatNumber } from "@/lib/format"
import { daysAgoFromToday, jakartaDay, totalScan, trialArchive, trialStatus, type HistoryActionKey, type TrialMember } from "@/lib/mock/trial"
import { OptionSelect } from "../../../marketing/_components/kit/option-select"
import { PageSizeSelect, Pager } from "../../../marketing/_components/kit/pager"
import { ProtoToastProvider } from "../../../marketing/_components/kit/proto-toast"
import { TabFilter } from "../../../marketing/_components/kit/tab-filter"
import { HistoryActionSelect, MemberNotes, ReasonBadges, TrialHeader, TrialStatusBadge, useUrlFilters } from "./trial-shared"

const DEFAULTS = { status: "all" }
const STATUS_KEYS = new Set(["all", "active", "inactive", "expired"])

const SORTS = [
  { value: "createdDesc", label: "Daftar terbaru" },
  { value: "createdAsc", label: "Daftar terlama" },
  { value: "expiredDesc", label: "Expired terbaru" },
  { value: "expiredAsc", label: "Expired terlama" },
]

export function TrialArchive() {
  return (
    <ProtoToastProvider>
      <ArchiveContent />
    </ProtoToastProvider>
  )
}

function ArchiveContent() {
  const { values, setValues } = useUrlFilters(DEFAULTS)
  const status = STATUS_KEYS.has(values.status) ? values.status : "all"

  const [members, setMembers] = useState<TrialMember[]>(trialArchive)
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState("createdDesc")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const update = (id: string, patch: Partial<TrialMember>) =>
    setMembers((current) => current.map((m) => (m.id === id ? { ...m, ...patch } : m)))

  const query = search.trim().toLowerCase()
  const withStatus = useMemo(() => members.map((m) => ({ m, status: trialStatus(m) })), [members])
  const searched = useMemo(
    () =>
      withStatus.filter(({ m }) => {
        if (query && !m.name.toLowerCase().includes(query) && !m.email.toLowerCase().includes(query)) return false
        const day = jakartaDay(m.createdAt)
        return (!from || day >= from) && (!to || day <= to)
      }),
    [withStatus, query, from, to],
  )

  const counts = {
    all: searched.length,
    active: searched.filter((x) => x.status === "active").length,
    inactive: searched.filter((x) => x.status === "inactive").length,
    expired: searched.filter((x) => x.status === "expired").length,
  }

  const filtered = useMemo(() => {
    const list = searched.filter((x) => status === "all" || x.status === status)
    const key = (m: TrialMember) => (sort.startsWith("created") ? m.createdAt : m.expiredAt)
    const dir = sort.endsWith("Asc") ? 1 : -1
    return [...list].sort((a, b) => key(a.m).localeCompare(key(b.m)) * dir)
  }, [searched, status, sort])

  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <PageContainer>
      <TrialHeader description="Arsip member trial yang mendaftar sebelum jendela monitoring: riwayat, total scan, dan tindak lanjut (data contoh)." />

      <div className="flex flex-col gap-3">
        <TabFilter
          label="Status"
          value={status}
          onChange={(v) => {
            setValues({ status: v })
            setPage(1)
          }}
          options={[
            { key: "all", label: "Semua", count: counts.all },
            { key: "active", label: "Aktif", count: counts.active },
            { key: "inactive", label: "Tidak aktif", count: counts.inactive },
            { key: "expired", label: "Expired", count: counts.expired },
          ]}
        />
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1 lg:min-w-52 lg:max-w-72">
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
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="shrink-0 text-sm text-muted-foreground">Tanggal daftar</span>
            <Input type="date" aria-label="Tanggal daftar dari" value={from} max={to || undefined} onChange={(e) => { setFrom(e.target.value); setPage(1) }} className="min-w-0 flex-1 bg-card lg:w-40 lg:flex-none" />
            <span className="text-muted-foreground">–</span>
            <Input type="date" aria-label="Tanggal daftar sampai" value={to} min={from || undefined} onChange={(e) => { setTo(e.target.value); setPage(1) }} className="min-w-0 flex-1 bg-card lg:w-40 lg:flex-none" />
          </div>
          <div className="flex items-center gap-2 lg:ml-auto">
            <OptionSelect ariaLabel="Urutkan" value={sort} onChange={setSort} options={SORTS.map((s) => ({ ...s, label: `Urutkan: ${s.label}` }))} className="w-full sm:w-56" />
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
                <TableHead>Tanggal daftar</TableHead>
                <TableHead>Paket</TableHead>
                <TableHead>Alasan</TableHead>
                <TableHead>Expired</TableHead>
                <TableHead>Terakhir scan</TableHead>
                <TableHead className="text-right">Total scan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>History action</TableHead>
                <TableHead>Next action</TableHead>
                <TableHead>Catatan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={13} className="py-10 text-center text-muted-foreground">
                    Tidak ada arsip trial yang cocok dengan filter.
                  </TableCell>
                </TableRow>
              )}
              {rows.map(({ m, status: st }, index) => (
                <TableRow key={m.id}>
                  <TableCell className="text-center text-muted-foreground tabular-nums">{(page - 1) * pageSize + index + 1}</TableCell>
                  <TableCell className="font-medium whitespace-nowrap">{m.name}</TableCell>
                  <TableCell className="text-muted-foreground">{m.email}</TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(m.createdAt)}</TableCell>
                  <TableCell>{m.planName}</TableCell>
                  <TableCell className="min-w-28">
                    <ReasonBadges reasons={m.reasons} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(m.expiredAt)}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {m.lastScanDay ? (
                      <div className="flex flex-col">
                        <span>{formatDate(m.lastScanDay)}</span>
                        <span className="text-xs text-muted-foreground">{daysAgoFromToday(m.lastScanDay)} hari lalu</span>
                      </div>
                    ) : (
                      "Belum scan"
                    )}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(totalScan(m))}</TableCell>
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
