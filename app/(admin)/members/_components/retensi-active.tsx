"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { RiLayoutGridLine, RiStarFill, RiStarLine, RiTableLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { StatusBadge } from "@/components/layout/status-badge"
import { countBy, formatDay, formatDaysAgo, PLAN_NAMES, SOURCE_LABEL, SUBSCRIPTION_LABEL } from "@/lib/mock/members"
import { retensiActiveMembers, retensiWindow, type RetensiFields, type RetensiMember } from "@/lib/mock/retensi"
import { cn } from "@/lib/utils"
import {
  EditMemberButton,
  EmptyRows,
  FilterGroup,
  FilterTabs,
  FreeTextCell,
  memberDetailHref,
  MemberLink,
  PlanBadge,
  RouteTabs,
  RowsPerPage,
  SearchBox,
  TablePager,
} from "./member-ui"
import { useProtoToast } from "./proto-toast"
import { ActionBadge, ActionSelect, RETENSI_TABS } from "./retensi-shared"
import { useUrlFilters } from "./use-url-filters"

const DEFAULTS = { search: "", subscriptionType: "all", plan: "all", source: "all", view: "table", page: 1, pageSize: 10 }

const TYPE_OPTIONS = [
  { key: "all", label: "Semua" },
  { key: "BULANAN", label: "Bulanan" },
  { key: "TAHUNAN", label: "Tahunan" },
  { key: "EMPTY", label: "Belum dipilih" },
]
const PLAN_OPTIONS = [{ key: "all", label: "Semua" }, ...PLAN_NAMES.map((n) => ({ key: n, label: n }))]
const SOURCE_OPTIONS = [
  { key: "all", label: "Semua" },
  { key: "legacyApp", label: SOURCE_LABEL.legacyApp },
  { key: "currentApp", label: SOURCE_LABEL.currentApp },
]
const VIEW_OPTIONS = [
  { key: "table", label: "Tabel", icon: RiTableLine },
  { key: "cards", label: "Kartu", icon: RiLayoutGridLine },
]

const CARD_TONE = {
  active: "border-success/60 bg-success/10 hover:bg-success/20",
  inactive: "border-warning/70 bg-warning/15 hover:bg-warning/25",
}

type Edits = Record<string, Partial<RetensiFields>>

function RetensiStatus({ status }: { status: RetensiMember["status"] }) {
  return status === "active" ? <StatusBadge tone="success">Aktif</StatusBadge> : <StatusBadge tone="warning">Tidak aktif</StatusBadge>
}

export function RetensiActive() {
  const { values, update } = useUrlFilters(DEFAULTS)
  const { notify, toaster } = useProtoToast()
  const [edits, setEdits] = useState<Edits>({})
  const [pinned, setPinned] = useState<string[]>([])
  const [openId, setOpenId] = useState<string | null>(null)
  const isCards = values.view === "cards"

  const base = useMemo(() => retensiActiveMembers.map((m) => ({ ...m, ...edits[m.id] })), [edits])

  const filtered = useMemo(() => {
    const q = values.search.trim().toLowerCase()
    const rows = base.filter((m) => {
      if (!isCards && values.subscriptionType !== "all" && (m.subscriptionType ?? "EMPTY") !== values.subscriptionType) return false
      if (values.plan !== "all" && m.plan !== values.plan) return false
      if (!isCards && values.source !== "all" && m.source !== values.source) return false
      if (q && !`${m.name} ${m.email}`.toLowerCase().includes(q)) return false
      return true
    })
    // Pinned first; the oldest last scan (most at risk) next.
    return rows.sort((a, b) => Number(pinned.includes(b.id)) - Number(pinned.includes(a.id)) || a.lastScan.localeCompare(b.lastScan))
  }, [base, values, pinned, isCards])

  const save = (id: string, patch: Partial<RetensiFields>) => {
    setEdits((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }))
    notify("Tersimpan di tampilan ini saja (prototipe, tidak ada data yang dikirim).")
  }

  const pageRows = filtered.slice((values.page - 1) * values.pageSize, values.page * values.pageSize)
  const openMember = openId ? (base.find((m) => m.id === openId) ?? null) : null

  return (
    <PageContainer>
      <PageHeader title="Retensi" description="Member yang berisiko berhenti: pantau, hubungi, dan catat tindak lanjutnya." />
      <RouteTabs tabs={RETENSI_TABS} />
      <p className="text-sm text-muted-foreground">
        Member dengan scan terakhir {formatDay(retensiWindow.from)} – {formatDay(retensiWindow.to)}
      </p>

      <Card className="gap-0 py-0">
        <div className="flex flex-col gap-3 p-4">
          <div role="tablist" aria-label="Tampilan" className="flex gap-1.5">
            {VIEW_OPTIONS.map((opt) => (
              <Button key={opt.key} role="tab" aria-selected={values.view === opt.key} size="sm" variant={values.view === opt.key ? "default" : "outline"} onClick={() => update({ view: opt.key })}>
                <opt.icon />
                {opt.label}
              </Button>
            ))}
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {!isCards && (
              <FilterGroup title="Langganan">
                <FilterTabs label="Langganan" options={TYPE_OPTIONS} value={values.subscriptionType} onChange={(v) => update({ subscriptionType: v })} counts={{ ...countBy(base, (m) => m.subscriptionType ?? "EMPTY"), all: base.length }} />
              </FilterGroup>
            )}
            <FilterGroup title="Paket">
              <FilterTabs label="Paket" options={PLAN_OPTIONS} value={values.plan} onChange={(v) => update({ plan: v })} counts={{ ...countBy(base, (m) => m.plan), all: base.length }} />
            </FilterGroup>
            {!isCards && (
              <FilterGroup title="Versi aplikasi">
                <FilterTabs label="Versi aplikasi" options={SOURCE_OPTIONS} value={values.source} onChange={(v) => update({ source: v })} counts={{ ...countBy(base, (m) => m.source), all: base.length }} />
              </FilterGroup>
            )}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchBox value={values.search} onChange={(v) => update({ search: v })} />
            {!isCards && (
              <div className="sm:ml-auto">
                <RowsPerPage value={values.pageSize} onChange={(size) => update({ pageSize: size })} />
              </div>
            )}
          </div>
        </div>

        {isCards ? (
          <div className="border-t p-4">
            {filtered.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">Tidak ada member yang cocok dengan filter.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setOpenId(m.id)}
                    className={cn("flex min-w-0 flex-col items-start gap-2 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50", CARD_TONE[m.status])}
                  >
                    <span className="line-clamp-2 w-full text-sm font-semibold break-words">{m.name}</span>
                    <PlanBadge plan={m.plan} />
                    <span className="sr-only">Status: {m.status === "active" ? "Aktif" : "Tidak aktif"}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center">No</TableHead>
                  <TableHead>Nama</TableHead>
                  <TableHead>Versi</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Paket</TableHead>
                  <TableHead>Scan Terakhir</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>History Action</TableHead>
                  <TableHead>Next Action</TableHead>
                  <TableHead>Catatan</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.length === 0 && <EmptyRows colSpan={11} />}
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
                            <MemberLink id={m.id} source={m.source}>
                              {m.name}
                            </MemberLink>
                            <span className="text-xs text-muted-foreground">{m.email}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{SOURCE_LABEL[m.source]}</TableCell>
                      <TableCell>{m.subscriptionType ? SUBSCRIPTION_LABEL[m.subscriptionType] : "-"}</TableCell>
                      <TableCell>{m.plan}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        <div className="flex flex-col">
                          <span>{formatDay(m.lastScan)}</span>
                          <span className="text-xs text-muted-foreground">{formatDaysAgo(m.lastScan)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <RetensiStatus status={m.status} />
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
                        <EditMemberButton id={m.id} source={m.source} />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
            <TablePager page={values.page} pageSize={values.pageSize} total={filtered.length} onPage={(page) => update({ page })} />
          </>
        )}
      </Card>

      <MemberDialog member={openMember} onClose={() => setOpenId(null)} onSave={save} />
      {toaster}
    </PageContainer>
  )
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="pt-1 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </>
  )
}

function MemberDialog({ member, onClose, onSave }: { member: RetensiMember | null; onClose: () => void; onSave: (id: string, patch: Partial<RetensiFields>) => void }) {
  return (
    <Dialog open={member !== null} onOpenChange={(open) => !open && onClose()}>
      {member && <MemberDialogBody key={member.id} member={member} onClose={onClose} onSave={onSave} />}
    </Dialog>
  )
}

function MemberDialogBody({ member, onClose, onSave }: { member: RetensiMember; onClose: () => void; onSave: (id: string, patch: Partial<RetensiFields>) => void }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<RetensiFields>({ historyAction: member.historyAction, nextAction: member.nextAction, notes: member.notes })

  const startEditing = () => {
    setDraft({ historyAction: member.historyAction, nextAction: member.nextAction, notes: member.notes })
    setEditing(true)
  }
  const save = () => {
    const patch: Partial<RetensiFields> = {}
    ;(Object.keys(draft) as (keyof RetensiFields)[]).forEach((k) => {
      if (draft[k] !== member[k]) patch[k] = draft[k]
    })
    if (Object.keys(patch).length > 0) onSave(member.id, patch)
    setEditing(false)
  }

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle className="pr-6 leading-snug break-words">{member.name}</DialogTitle>
        <DialogDescription>{member.email}</DialogDescription>
      </DialogHeader>
      <dl className="grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-2 text-sm">
        <DetailRow label="Paket">
          <PlanBadge plan={member.plan} />
        </DetailRow>
        <DetailRow label="Versi">{SOURCE_LABEL[member.source]}</DetailRow>
        <DetailRow label="Tipe">{member.subscriptionType ? SUBSCRIPTION_LABEL[member.subscriptionType] : "-"}</DetailRow>
        <DetailRow label="Scan terakhir">
          {formatDay(member.lastScan)} · {formatDaysAgo(member.lastScan)}
        </DetailRow>
        <DetailRow label="Status">
          <RetensiStatus status={member.status} />
        </DetailRow>
        <DetailRow label="History action">{editing ? <ActionSelect label="History action" value={draft.historyAction} onChange={(v) => setDraft((d) => ({ ...d, historyAction: v }))} /> : <ActionBadge value={member.historyAction} />}</DetailRow>
        <DetailRow label="Next action">{editing ? <ActionSelect label="Next action" value={draft.nextAction} onChange={(v) => setDraft((d) => ({ ...d, nextAction: v }))} /> : <ActionBadge value={member.nextAction} />}</DetailRow>
        <DetailRow label="Catatan">
          {editing ? <Textarea value={draft.notes} onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))} placeholder="Tulis catatan..." aria-label="Catatan" /> : member.notes || <span className="text-muted-foreground">-</span>}
        </DetailRow>
      </dl>
      <DialogFooter className="sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" nativeButton={false} render={<Link href={memberDetailHref(member.id, member.source)} />}>
            Detail member
          </Button>
          <EditMemberButton id={member.id} source={member.source} label="Edit member" />
        </div>
        {editing ? (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
              Batal
            </Button>
            <Button size="sm" onClick={save}>
              Simpan
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={startEditing}>
              Mode edit
            </Button>
            <Button size="sm" onClick={onClose}>
              Tutup
            </Button>
          </div>
        )}
      </DialogFooter>
    </DialogContent>
  )
}
