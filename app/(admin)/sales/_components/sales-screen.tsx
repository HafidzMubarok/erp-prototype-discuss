"use client"

import { useMemo, useState } from "react"
import { RiAddLine, RiDeleteBinLine, RiFilter3Line, RiSearchLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import { formatDate, formatNumber } from "@/lib/format"
import {
  LAST_ACTIONS,
  LEAD_SIZES,
  LEAD_STATUSES,
  LOST_REASONS,
  salesLeads,
  STATUS_UPDATED_PERIODS,
  type LastAction,
  type LeadSize,
  type LeadStatus,
  type LostReason,
  type SalesLead,
  type StatusUpdatedPeriod,
} from "@/lib/mock/sales"
import { ConfirmDialog } from "../../marketing/_components/kit/confirm-dialog"
import { OptionSelect } from "../../marketing/_components/kit/option-select"
import { PageSizeSelect, Pager } from "../../marketing/_components/kit/pager"
import { ProtoToastProvider, useProtoToast } from "../../marketing/_components/kit/proto-toast"
import { TabFilter } from "../../marketing/_components/kit/tab-filter"
import { CreateLeadDialog } from "./create-lead-dialog"

const ALL = "all"
const STATUS_TONE: Partial<Record<LeadStatus, StatusTone>> = { deal: "success", followUp: "warning", lost: "danger" }
const statusOptions = LEAD_STATUSES.map((s) => ({ value: s.key, label: s.label }))
const sizeOptions = LEAD_SIZES.map((s) => ({ value: s.key, label: s.label }))
const actionOptions = LAST_ACTIONS.map((s) => ({ value: s.key, label: s.label }))
const reasonOptions = LOST_REASONS.map((s) => ({ value: s.key, label: s.label }))
const periodOptions = STATUS_UPDATED_PERIODS.map((p) => ({ value: p.key, label: p.label }))
const MOCK_NOW_ISO = "2026-12-17T10:00:00+07:00"

type Filters = {
  search: string
  status: string
  size: string
  action: string
  reason: string
  period: StatusUpdatedPeriod
  leadFrom: string
  leadTo: string
  fuFrom: string
  fuTo: string
}

const initialFilters: Filters = {
  search: "",
  status: ALL,
  size: ALL,
  action: ALL,
  reason: ALL,
  period: "all",
  leadFrom: "",
  leadTo: "",
  fuFrom: "",
  fuTo: "",
}

function matches(lead: SalesLead, f: Filters, skip?: "status" | "size") {
  const q = f.search.trim().toLowerCase()
  if (q) {
    const digits = q.replace(/\D/g, "")
    const phoneHit = digits !== "" && lead.phone.replace(/\D/g, "").includes(digits)
    if (!phoneHit && !lead.notes.toLowerCase().includes(q)) return false
  }
  if (skip !== "status" && f.status !== ALL && lead.status !== f.status) return false
  if (skip !== "size" && f.size !== ALL && lead.leadSize !== f.size) return false
  if (f.action !== ALL && lead.lastAction !== f.action) return false
  if (f.reason !== ALL && lead.lostReason !== f.reason) return false
  const from = STATUS_UPDATED_PERIODS.find((p) => p.key === f.period)?.from
  if (from && lead.statusUpdatedAt.slice(0, 10) < from) return false
  if (f.leadFrom && lead.leadDate < f.leadFrom) return false
  if (f.leadTo && lead.leadDate > f.leadTo) return false
  if (f.fuFrom && (!lead.lastFuAt || lead.lastFuAt < f.fuFrom)) return false
  if (f.fuTo && (!lead.lastFuAt || lead.lastFuAt > f.fuTo)) return false
  return true
}

export function SalesScreen() {
  return (
    <ProtoToastProvider>
      <SalesContent />
    </ProtoToastProvider>
  )
}

function SalesContent() {
  const toast = useProtoToast()
  const [leads, setLeads] = useState<SalesLead[]>(salesLeads)
  const [filters, setFilters] = useState<Filters>(initialFilters)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [showFilters, setShowFilters] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPage(1)
  }

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { [ALL]: 0 }
    for (const lead of leads) {
      if (!matches(lead, filters, "status")) continue
      counts[lead.status] = (counts[lead.status] ?? 0) + 1
      counts[ALL] += 1
    }
    return counts
  }, [leads, filters])

  const sizeCounts = useMemo(() => {
    const counts: Record<string, number> = { [ALL]: 0 }
    for (const lead of leads) {
      if (!matches(lead, filters, "size")) continue
      counts[lead.leadSize] = (counts[lead.leadSize] ?? 0) + 1
      counts[ALL] += 1
    }
    return counts
  }, [leads, filters])

  const filtered = useMemo(() => leads.filter((lead) => matches(lead, filters)), [leads, filters])
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const pageIds = rows.map((r) => r.id)
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => selected.has(id))
  const someOnPage = pageIds.some((id) => selected.has(id))

  const activeFilterCount = [
    filters.action !== ALL,
    filters.reason !== ALL,
    filters.period !== "all",
    !!(filters.leadFrom || filters.leadTo),
    !!(filters.fuFrom || filters.fuTo),
  ].filter(Boolean).length

  const update = (id: string, patch: Partial<SalesLead>) =>
    setLeads((current) => current.map((lead) => (lead.id === id ? { ...lead, ...patch } : lead)))

  const toggleRow = (id: string, checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })

  const togglePage = (checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current)
      for (const id of pageIds) {
        if (checked) next.add(id)
        else next.delete(id)
      }
      return next
    })

  const deleteSelected = () => {
    const count = selected.size
    setLeads((current) => current.filter((lead) => !selected.has(lead.id)))
    setSelected(new Set())
    toast(`${count} lead dihapus (data contoh, hanya di layar ini).`)
  }

  const statusLabel = (status: LeadStatus) => LEAD_STATUSES.find((s) => s.key === status)?.label ?? status

  return (
    <PageContainer>
      <PageHeader
        title="Sales"
        description="Pantau lead dari baru masuk sampai Deal. Status, tindak lanjut dan catatan bisa diubah langsung di tabel (data contoh, tidak disimpan)."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <RiAddLine />
            Tambah Lead
          </Button>
        }
      />

      <div className="flex flex-col gap-3">
        <TabFilter
          label="Status funnel"
          value={filters.status}
          onChange={(v) => setFilter("status", v)}
          options={[{ key: ALL, label: "Semua", count: statusCounts[ALL] ?? 0 }, ...LEAD_STATUSES.map((s) => ({ key: s.key, label: s.label, count: statusCounts[s.key] ?? 0 }))]}
        />
        <TabFilter
          label="Ukuran lead"
          value={filters.size}
          onChange={(v) => setFilter("size", v)}
          options={[{ key: ALL, label: "Semua ukuran", count: sizeCounts[ALL] ?? 0 }, ...LEAD_SIZES.map((s) => ({ key: s.key, label: s.label, count: sizeCounts[s.key] ?? 0 }))]}
        />

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            variant="destructive"
            disabled={selected.size === 0}
            onClick={() => setDeleteOpen(true)}
            className="w-full sm:w-auto"
          >
            <RiDeleteBinLine />
            Hapus{selected.size > 0 ? ` (${selected.size})` : ""}
          </Button>
          <div className="relative min-w-0 flex-1 sm:max-w-72">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Cari lead"
              placeholder="Cari nomor HP atau catatan"
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
              className="bg-card pl-8"
            />
          </div>
          <div className="flex items-center gap-2 sm:ml-auto">
            <Button variant="outline" className="relative flex-1 xl:hidden" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>
              <RiFilter3Line />
              Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </Button>
            <PageSizeSelect value={pageSize} onChange={(n) => { setPageSize(n); setPage(1) }} className="w-32" />
          </div>
        </div>

        <div className={`${showFilters ? "grid" : "hidden"} grid-cols-1 gap-2 sm:grid-cols-2 xl:grid xl:grid-cols-4`}>
          <OptionSelect
            ariaLabel="Filter aksi terakhir"
            value={filters.action === ALL ? "" : filters.action}
            onChange={(v) => setFilter("action", v || ALL)}
            options={[{ value: "", label: "Semua aksi terakhir" }, ...actionOptions]}
            placeholder="Aksi terakhir"
            className="w-full"
          />
          <OptionSelect
            ariaLabel="Filter alasan lost"
            value={filters.reason === ALL ? "" : filters.reason}
            onChange={(v) => setFilter("reason", v || ALL)}
            options={[{ value: "", label: "Semua alasan lost" }, ...reasonOptions]}
            placeholder="Alasan lost"
            className="w-full"
          />
          <OptionSelect
            ariaLabel="Filter status diupdate"
            value={filters.period}
            onChange={(v) => setFilter("period", v as StatusUpdatedPeriod)}
            options={periodOptions.map((o) => ({ ...o, label: `Status diupdate: ${o.label}` }))}
            className="w-full"
          />
          <div className="flex items-center gap-1.5 sm:col-span-2 xl:col-span-1">
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              disabled={activeFilterCount === 0}
              onClick={() => { setFilters((f) => ({ ...initialFilters, search: f.search, status: f.status, size: f.size })); setPage(1) }}
            >
              Reset filter
            </Button>
          </div>
          <DateRangeField label="Tanggal lead" from={filters.leadFrom} to={filters.leadTo} onFrom={(v) => setFilter("leadFrom", v)} onTo={(v) => setFilter("leadTo", v)} />
          <DateRangeField label="FU terakhir" from={filters.fuFrom} to={filters.fuTo} onFrom={(v) => setFilter("fuFrom", v)} onTo={(v) => setFilter("fuTo", v)} />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="rounded-lg border bg-card">
          <Table className="min-w-[1100px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    aria-label="Pilih semua di halaman ini"
                    checked={allOnPage}
                    indeterminate={!allOnPage && someOnPage}
                    onCheckedChange={(v) => togglePage(!!v)}
                  />
                </TableHead>
                <TableHead>No HP</TableHead>
                <TableHead>Tanggal lead</TableHead>
                <TableHead>Ukuran lead</TableHead>
                <TableHead>Status funnel</TableHead>
                <TableHead>Status diupdate</TableHead>
                <TableHead>FU terakhir</TableHead>
                <TableHead>Aksi terakhir</TableHead>
                <TableHead>Alasan lost</TableHead>
                <TableHead>Catatan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="py-10 text-center text-muted-foreground">
                    Tidak ada lead yang cocok dengan filter.
                  </TableCell>
                </TableRow>
              )}
              {rows.map((lead) => (
                <TableRow key={lead.id} data-state={selected.has(lead.id) ? "selected" : undefined}>
                  <TableCell>
                    <Checkbox aria-label={`Pilih ${lead.phone}`} checked={selected.has(lead.id)} onCheckedChange={(v) => toggleRow(lead.id, !!v)} />
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap tabular-nums">{lead.phone}</TableCell>
                  <TableCell>
                    <Input
                      type="date"
                      aria-label={`Tanggal lead ${lead.phone}`}
                      value={lead.leadDate}
                      onChange={(e) => e.target.value && update(lead.id, { leadDate: e.target.value })}
                      className="h-8 w-36 bg-card"
                    />
                  </TableCell>
                  <TableCell>
                    <OptionSelect
                      size="sm"
                      ariaLabel={`Ukuran lead ${lead.phone}`}
                      value={lead.leadSize}
                      options={sizeOptions}
                      onChange={(v) => update(lead.id, { leadSize: v as LeadSize })}
                      className="w-52"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <OptionSelect
                        size="sm"
                        ariaLabel={`Status funnel ${lead.phone}`}
                        value={lead.status}
                        options={statusOptions}
                        onChange={(v) => {
                          update(lead.id, { status: v as LeadStatus, statusUpdatedAt: MOCK_NOW_ISO })
                          toast(`Status ${lead.phone} diubah ke ${statusLabel(v as LeadStatus)} (data contoh).`)
                        }}
                        className="w-32"
                      />
                      {STATUS_TONE[lead.status] && <StatusBadge tone={STATUS_TONE[lead.status]!}>{statusLabel(lead.status)}</StatusBadge>}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(lead.statusUpdatedAt)}</TableCell>
                  <TableCell>
                    <Input
                      type="date"
                      aria-label={`FU terakhir ${lead.phone}`}
                      value={lead.lastFuAt ?? ""}
                      onChange={(e) => update(lead.id, { lastFuAt: e.target.value || null })}
                      className="h-8 w-36 bg-card"
                    />
                  </TableCell>
                  <TableCell>
                    <OptionSelect
                      size="sm"
                      ariaLabel={`Aksi terakhir ${lead.phone}`}
                      value={lead.lastAction ?? ""}
                      placeholder="Pilih"
                      options={actionOptions}
                      onChange={(v) => update(lead.id, { lastAction: (v || null) as LastAction | null })}
                      className="w-32"
                    />
                  </TableCell>
                  <TableCell>
                    <OptionSelect
                      size="sm"
                      ariaLabel={`Alasan lost ${lead.phone}`}
                      value={lead.lostReason ?? ""}
                      placeholder="Pilih"
                      options={reasonOptions}
                      onChange={(v) => update(lead.id, { lostReason: (v || null) as LostReason | null })}
                      className="w-44"
                    />
                  </TableCell>
                  <TableCell>
                    <NotesCell key={lead.id} lead={lead} onSave={(notes) => update(lead.id, { notes })} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Pager page={page} pageSize={pageSize} total={filtered.length} onPage={setPage} />
        <p className="text-xs text-muted-foreground">
          Total {formatNumber(leads.length)} lead. Perubahan hanya berlaku selama halaman ini terbuka (perilaku prototipe).
        </p>
      </div>

      <CreateLeadDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        existingPhones={leads.map((l) => l.phone)}
        onCreate={(lead) => {
          setLeads((current) => [lead, ...current])
          setPage(1)
          toast("Lead baru ditambahkan (data contoh).")
        }}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Hapus lead terpilih?"
        description={`${selected.size} lead akan dihapus dari daftar. Di prototipe ini data tidak disimpan, jadi muat ulang halaman akan memulihkannya.`}
        confirmLabel="Hapus"
        destructive
        onConfirm={deleteSelected}
      />
    </PageContainer>
  )
}

function NotesCell({ lead, onSave }: { lead: SalesLead; onSave: (notes: string) => void }) {
  const [value, setValue] = useState(lead.notes)
  return (
    <Textarea
      aria-label={`Catatan ${lead.phone}`}
      rows={1}
      value={value}
      placeholder="Tulis catatan..."
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => value !== lead.notes && onSave(value)}
      className="min-h-8 w-56 resize-none bg-card py-1.5 text-sm"
    />
  )
}

function DateRangeField({
  label,
  from,
  to,
  onFrom,
  onTo,
}: {
  label: string
  from: string
  to: string
  onFrom: (v: string) => void
  onTo: (v: string) => void
}) {
  return (
    <div className="flex min-w-0 items-center gap-1.5 sm:col-span-2">
      <span className="shrink-0 text-sm text-muted-foreground">{label}</span>
      <Input type="date" aria-label={`${label} dari`} value={from} max={to || undefined} onChange={(e) => onFrom(e.target.value)} className="min-w-0 flex-1 bg-card" />
      <span className="text-muted-foreground">–</span>
      <Input type="date" aria-label={`${label} sampai`} value={to} min={from || undefined} onChange={(e) => onTo(e.target.value)} className="min-w-0 flex-1 bg-card" />
    </div>
  )
}

