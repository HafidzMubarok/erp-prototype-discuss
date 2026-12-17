"use client"

import { useMemo, useState } from "react"
import { RiStarFill, RiStarLine } from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { countBy, dayDiff, formatDay, formatDaysAgo, PLAN_NAMES } from "@/lib/mock/members"
import {
  RETENSI_AFTER_DAYS_WITHOUT_SCAN,
  retensiTrialMembers,
  TRIAL_RETENSI_MIN_DAY_WITHOUT_ANY_SCAN,
  TRIAL_WINDOW_DAYS,
  type RetensiFields,
} from "@/lib/mock/retensi"
import { EditMemberButton, EmptyRows, FilterGroup, FilterTabs, FreeTextCell, MemberLink, RouteTabs, RowsPerPage, SearchBox, TablePager } from "./member-ui"
import { useProtoToast } from "./proto-toast"
import { ActionSelect, RETENSI_TABS } from "./retensi-shared"
import { useUrlFilters } from "./use-url-filters"

const DEFAULTS = { search: "", reason: "all", plan: "all", page: 1, pageSize: 10 }

const REASON_OPTIONS = [
  { key: "all", label: "Semua" },
  { key: "NEVER_SCANNED", label: "Belum pernah scan" },
  { key: "STOPPED", label: "Berhenti scan" },
]
const PLAN_OPTIONS = [{ key: "all", label: "Semua" }, ...PLAN_NAMES.map((n) => ({ key: n, label: n }))]

export function RetensiTrial() {
  const { values, update } = useUrlFilters(DEFAULTS)
  const { notify, toaster } = useProtoToast()
  const [edits, setEdits] = useState<Record<string, Partial<RetensiFields>>>({})
  const [pinned, setPinned] = useState<string[]>([])

  const base = useMemo(() => retensiTrialMembers.map((m) => ({ ...m, ...edits[m.id] })), [edits])

  const filtered = useMemo(() => {
    const q = values.search.trim().toLowerCase()
    const rows = base.filter((m) => {
      if (values.reason !== "all" && m.reason !== values.reason) return false
      if (values.plan !== "all" && m.plan !== values.plan) return false
      if (q && !`${m.name} ${m.email}`.toLowerCase().includes(q)) return false
      return true
    })
    return rows.sort((a, b) => Number(pinned.includes(b.id)) - Number(pinned.includes(a.id)) || a.expiredAt.localeCompare(b.expiredAt))
  }, [base, values, pinned])

  const save = (id: string, patch: Partial<RetensiFields>) => {
    setEdits((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }))
    notify("Tersimpan di tampilan ini saja (prototipe, tidak ada data yang dikirim).")
  }

  const pageRows = filtered.slice((values.page - 1) * values.pageSize, values.page * values.pageSize)

  return (
    <PageContainer>
      <PageHeader title="Retensi" description="Member yang berisiko berhenti: pantau, hubungi, dan catat tindak lanjutnya." />
      <RouteTabs tabs={RETENSI_TABS} />
      <p className="text-sm text-muted-foreground">
        Trial belum expired (terdaftar ≤ {TRIAL_WINDOW_DAYS} hari) yang belum pernah scan sejak hari ke-{TRIAL_RETENSI_MIN_DAY_WITHOUT_ANY_SCAN}, atau sudah ≥ {RETENSI_AFTER_DAYS_WITHOUT_SCAN} hari tidak scan.
      </p>

      <Card className="gap-0 py-0">
        <div className="flex flex-col gap-3 p-4">
          <div className="grid gap-3 lg:grid-cols-2">
            <FilterGroup title="Alasan">
              <FilterTabs label="Alasan" options={REASON_OPTIONS} value={values.reason} onChange={(v) => update({ reason: v })} counts={{ ...countBy(base, (m) => m.reason), all: base.length }} />
            </FilterGroup>
            <FilterGroup title="Paket">
              <FilterTabs label="Paket" options={PLAN_OPTIONS} value={values.plan} onChange={(v) => update({ plan: v })} counts={{ ...countBy(base, (m) => m.plan), all: base.length }} />
            </FilterGroup>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchBox value={values.search} onChange={(v) => update({ search: v })} />
            <div className="sm:ml-auto">
              <RowsPerPage value={values.pageSize} onChange={(size) => update({ pageSize: size })} />
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12 text-center">No</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>Hari ke-</TableHead>
              <TableHead>Paket</TableHead>
              <TableHead>Scan Terakhir</TableHead>
              <TableHead>Expired</TableHead>
              <TableHead>History Action</TableHead>
              <TableHead>Next Action</TableHead>
              <TableHead>Catatan</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.length === 0 && <EmptyRows colSpan={10} />}
            {pageRows.map((m, index) => {
              const isPinned = pinned.includes(m.id)
              return (
                <TableRow key={m.id}>
                  <TableCell className="text-center">{(values.page - 1) * values.pageSize + index + 1}</TableCell>
                  <TableCell>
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
                        <MemberLink id={m.id} source="currentApp">
                          {m.name}
                        </MemberLink>
                        <span className="text-xs text-muted-foreground">{m.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">Hari ke-{m.trialDay}</TableCell>
                  <TableCell>{m.plan}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {m.lastScan ? (
                      <div className="flex flex-col">
                        <span>{formatDay(m.lastScan)}</span>
                        <span className="text-xs text-muted-foreground">{formatDaysAgo(m.lastScan)}</span>
                      </div>
                    ) : (
                      <Badge variant="destructive">Belum pernah scan</Badge>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex flex-col">
                      <span>{formatDay(m.expiredAt)}</span>
                      <span className="text-xs text-muted-foreground">sisa {-dayDiff(m.expiredAt)} hari</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <ActionSelect label="History action" value={m.historyAction} onChange={(v) => save(m.id, { historyAction: v })} />
                  </TableCell>
                  <TableCell>
                    <ActionSelect label="Next action" value={m.nextAction} onChange={(v) => save(m.id, { nextAction: v })} />
                  </TableCell>
                  <TableCell>
                    <FreeTextCell value={m.notes} onChange={(v) => save(m.id, { notes: v })} placeholder="Tulis catatan..." />
                  </TableCell>
                  <TableCell>
                    <EditMemberButton id={m.id} source="currentApp" />
                  </TableCell>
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
