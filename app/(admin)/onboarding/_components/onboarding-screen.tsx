"use client"

import { useState } from "react"
import {
  RiAddLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiClipboardLine,
  RiDeleteBinLine,
  RiRefreshLine,
  RiSearchLine,
  RiSkipBackMiniLine,
  RiSkipForwardMiniLine,
  RiStarLine,
} from "@remixicon/react"
import { ProtoToaster, protoToast } from "@/app/(admin)/_p4/proto-toast"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { formatNumber, formatRupiah } from "@/lib/format"
import { MOCK_NOW } from "@/lib/mock/clock"
import {
  marketplaceOptions,
  onboardingRows,
  sourceOptions,
  statusOptions,
  stepOptions,
  versionOptions,
  type OnboardingRow,
  type OnboardingStatus,
} from "@/lib/mock/onboarding"
import { CountTabs } from "./count-tabs"
import { CreateOnboardingDialog } from "./create-dialog"
import { OnboardingDetailDialog } from "./detail-dialog"
import { InlineSelect } from "./inline-select"
import { MarketplacePicker } from "./marketplace-picker"
import { PriorityDialog } from "./priority-dialog"

const statusTone: Record<OnboardingStatus, StatusTone> = {
  active: "success",
  risk: "warning",
  danger: "danger",
  success: "success",
  failed: "neutral",
}

const ONGOING: OnboardingStatus[] = ["active", "risk", "danger"]
const PAGE_SIZES = [10, 25, 50]
const ALL = "all"

/**
 * Onboarding (hidden page): follow-up of newly converted members. Inline edits, filters, create, delete and
 * the two dialogs are prototype behaviour on local state; nothing is saved.
 */
export function OnboardingScreen() {
  const [rows, setRows] = useState<OnboardingRow[]>(onboardingRows)
  const [step, setStep] = useState(ALL)
  const [status, setStatus] = useState("ongoing")
  const [version, setVersion] = useState(ALL)
  const [source, setSource] = useState(ALL)
  const [marketplace, setMarketplace] = useState(ALL)
  const [search, setSearch] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string[]>([])
  const [createOpen, setCreateOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [priorityId, setPriorityId] = useState<string | null>(null)

  const update = (id: string, patch: Partial<OnboardingRow>) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))

  const q = search.trim().toLowerCase()
  const common = (r: OnboardingRow) =>
    (!q || [r.member.name, r.member.phone, r.member.email].some((s) => s.toLowerCase().includes(q))) &&
    (source === ALL || r.source === source) &&
    (marketplace === ALL || r.marketplaces.includes(marketplace as never)) &&
    (!from || (r.konversiDate !== null && r.konversiDate >= from)) &&
    (!to || (r.konversiDate !== null && r.konversiDate <= to))
  const matchStatus = (r: OnboardingRow) => (status === "ongoing" ? ONGOING.includes(r.status) : r.status === status)
  const base = rows.filter(common)

  // Each tab group counts rows that pass the other two groups, like the source's counters.
  const count = (key: (r: OnboardingRow) => string, skip: "step" | "status" | "version") => {
    const out: Record<string, number> = { [ALL]: 0 }
    for (const r of base) {
      if (skip !== "step" && step !== ALL && String(r.step) !== step) continue
      if (skip !== "status" && !matchStatus(r)) continue
      if (skip !== "version" && version !== ALL && r.version !== version) continue
      out[key(r)] = (out[key(r)] ?? 0) + 1
      out[ALL]++
    }
    return out
  }
  const stepCounts = count((r) => String(r.step), "step")
  const versionCounts = count((r) => r.version, "version")
  const statusCounts = count((r) => r.status, "status")
  statusCounts.ongoing = ONGOING.reduce((n, s) => n + (statusCounts[s] ?? 0), 0)

  const filtered = base.filter(
    (r) => (step === ALL || String(r.step) === step) && matchStatus(r) && (version === ALL || r.version === version),
  )
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, totalPages)
  const pageRows = filtered.slice((current - 1) * pageSize, current * pageSize)
  const pageIds = pageRows.map((r) => r.id)
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id))
  const someSelected = pageIds.some((id) => selected.includes(id))

  const filterChange = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v)
    setPage(1)
  }
  const detailRow = rows.find((r) => r.id === detailId)
  const priorityRow = rows.find((r) => r.id === priorityId)

  return (
    <PageContainer>
      <PageHeader title="Onboarding" description="Pantau 7 hari pertama member yang baru berlangganan." />
      <TooltipProvider>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <CountTabs
                options={[{ key: ALL, label: "Semua" }, ...stepOptions]}
                counts={stepCounts}
                value={step}
                onChange={filterChange(setStep)}
              />
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Perbarui step"
                      onClick={() => protoToast("Step berhasil diperbarui")}
                    />
                  }
                >
                  <RiRefreshLine />
                </TooltipTrigger>
                <TooltipContent>Perbarui step dari tanggal konversi</TooltipContent>
              </Tooltip>
            </div>
            <CountTabs
              options={[{ key: "ongoing", label: "Berjalan" }, ...statusOptions]}
              counts={statusCounts}
              value={status}
              onChange={filterChange(setStatus)}
            />
            <CountTabs
              options={[{ key: ALL, label: "Semua" }, ...versionOptions]}
              counts={versionCounts}
              value={version}
              onChange={filterChange(setVersion)}
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
            <div className="relative sm:col-span-2 lg:w-64">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => filterChange(setSearch)(e.target.value)}
                placeholder="Cari nama, telepon, atau email"
                aria-label="Cari member"
                className="bg-card pl-8"
              />
            </div>
            <InlineSelect
              value={source}
              options={[{ key: ALL, label: "Semua sumber" }, ...sourceOptions]}
              ariaLabel="Filter sumber"
              className="h-8 lg:w-40"
              onChange={filterChange(setSource)}
            />
            <InlineSelect
              value={marketplace}
              options={[{ key: ALL, label: "Semua marketplace" }, ...marketplaceOptions]}
              ariaLabel="Filter marketplace"
              className="h-8 lg:w-44"
              onChange={filterChange(setMarketplace)}
            />
            <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
              <Input
                type="date"
                value={from}
                max={to || undefined}
                aria-label="Tanggal konversi dari"
                className="bg-card lg:w-36"
                onChange={(e) => filterChange(setFrom)(e.target.value)}
              />
              <span className="text-sm text-muted-foreground">s/d</span>
              <Input
                type="date"
                value={to}
                min={from || undefined}
                aria-label="Tanggal konversi sampai"
                className="bg-card lg:w-36"
                onChange={(e) => filterChange(setTo)(e.target.value)}
              />
            </div>
            <InlineSelect
              value={String(pageSize)}
              options={PAGE_SIZES.map((n) => ({ key: String(n), label: `${n} baris` }))}
              ariaLabel="Baris per halaman"
              className="h-8 lg:w-28"
              onChange={(v) => filterChange(setPageSize)(Number(v))}
            />
            <div className="flex gap-2 sm:col-span-2 lg:col-span-1 lg:ml-auto">
              <Button variant="destructive" disabled={selected.length === 0} onClick={() => setDeleteOpen(true)}>
                <RiDeleteBinLine />
                {selected.length}
              </Button>
              <Button className="flex-1 lg:flex-none" onClick={() => setCreateOpen(true)}>
                <RiAddLine />
                Buat Onboarding
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border bg-card">
            <Table className="min-w-[1280px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      checked={allSelected}
                      indeterminate={!allSelected && someSelected}
                      aria-label="Pilih semua baris"
                      onCheckedChange={(c) =>
                        setSelected((prev) => (c ? [...new Set([...prev, ...pageIds])] : prev.filter((id) => !pageIds.includes(id))))
                      }
                    />
                  </TableHead>
                  <TableHead>Member</TableHead>
                  <TableHead>Versi</TableHead>
                  <TableHead>Sumber</TableHead>
                  <TableHead>Marketplace</TableHead>
                  <TableHead>Tanggal Konversi</TableHead>
                  <TableHead>Step</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Catatan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                      Tidak ada data onboarding yang cocok.
                    </TableCell>
                  </TableRow>
                )}
                {pageRows.map((r) => (
                  <TableRow key={r.id} data-state={selected.includes(r.id) ? "selected" : undefined}>
                    <TableCell>
                      <Checkbox
                        checked={selected.includes(r.id)}
                        aria-label={`Pilih ${r.member.name}`}
                        onCheckedChange={(c) => setSelected((prev) => (c ? [...prev, r.id] : prev.filter((id) => id !== r.id)))}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex min-w-56 flex-col gap-0.5 text-sm">
                          <span>{r.member.phone}</span>
                          <span className="font-medium">
                            {r.member.name} ({r.member.planName})
                          </span>
                          <span className="text-muted-foreground">Bulanan ({formatRupiah(r.member.planPrice)})</span>
                          <span className="text-muted-foreground">{r.member.email}</span>
                        </div>
                        <div className="flex gap-2">
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <Button
                                  variant="outline"
                                  size="icon-sm"
                                  aria-label="Detail onboarding"
                                  onClick={() => setDetailId(r.id)}
                                />
                              }
                            >
                              <RiClipboardLine />
                            </TooltipTrigger>
                            <TooltipContent>Detail onboarding</TooltipContent>
                          </Tooltip>
                          {r.version === "baru" && (
                            <Tooltip>
                              <TooltipTrigger
                                render={
                                  <Button
                                    variant="outline"
                                    size="icon-sm"
                                    aria-label="Prioritas 7 Hari"
                                    onClick={() => setPriorityId(r.id)}
                                  />
                                }
                              >
                                <RiStarLine />
                              </TooltipTrigger>
                              <TooltipContent>Prioritas 7 Hari</TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="w-36">
                      <InlineSelect value={r.version} options={versionOptions} ariaLabel="Versi" onChange={(v) => update(r.id, { version: v as OnboardingRow["version"] })} />
                    </TableCell>
                    <TableCell className="w-40">
                      <InlineSelect value={r.source} options={sourceOptions} ariaLabel="Sumber" onChange={(v) => update(r.id, { source: v as OnboardingRow["source"] })} />
                    </TableCell>
                    <TableCell>
                      <MarketplacePicker value={r.marketplaces} onChange={(marketplaces) => update(r.id, { marketplaces })} />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="date"
                        value={r.konversiDate ?? ""}
                        max={MOCK_NOW.toISOString().slice(0, 10)}
                        aria-label="Tanggal konversi"
                        className="h-8 w-40"
                        onChange={(e) => update(r.id, { konversiDate: e.target.value || null })}
                      />
                    </TableCell>
                    <TableCell className="w-48">
                      <InlineSelect value={String(r.step)} options={stepOptions} ariaLabel="Step" onChange={(v) => update(r.id, { step: Number(v) })} />
                    </TableCell>
                    <TableCell className="w-36">
                      <InlineSelect
                        value={r.status}
                        options={statusOptions}
                        ariaLabel="Status"
                        onChange={(v) => update(r.id, { status: v as OnboardingStatus })}
                        renderValue={(key) => (
                          <StatusBadge tone={statusTone[key as OnboardingStatus]}>
                            {statusOptions.find((s) => s.key === key)?.label}
                          </StatusBadge>
                        )}
                      />
                    </TableCell>
                    <TableCell>
                      <Textarea
                        value={r.note}
                        aria-label="Catatan"
                        className="min-h-9 min-w-48"
                        onChange={(e) => update(r.id, { note: e.target.value })}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">
              {formatNumber(filtered.length)} data · Halaman {current} dari {totalPages}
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
      </TooltipProvider>

      {createOpen && (
        <CreateOnboardingDialog
          onOpenChange={setCreateOpen}
          onCreate={(version, member) => {
            setRows((prev) => [
              {
                id: `ob-new-${prev.length + 1}`,
                member,
                version,
                source: "lainnya",
                marketplaces: [],
                konversiDate: MOCK_NOW.toISOString().slice(0, 10),
                step: 0,
                status: "active",
                note: "",
                tutorialDate: null,
                meetingDate: null,
              },
              ...prev,
            ])
            setStatus("ongoing")
            setStep(ALL)
            setVersion(ALL)
            setCreateOpen(false)
            protoToast("Onboarding berhasil dibuat")
          }}
        />
      )}
      {detailRow && (
        <OnboardingDetailDialog
          key={detailRow.id}
          row={detailRow}
          onOpenChange={(open) => !open && setDetailId(null)}
          onDatesChange={(patch) => update(detailRow.id, patch)}
        />
      )}
      {priorityRow && <PriorityDialog key={priorityRow.id} row={priorityRow} onOpenChange={(open) => !open && setPriorityId(null)} />}

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Data Onboarding</AlertDialogTitle>
            <AlertDialogDescription>Apakah Anda yakin akan menghapus {selected.length} data onboarding?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                setRows((prev) => prev.filter((r) => !selected.includes(r.id)))
                protoToast(`${selected.length} data onboarding berhasil dihapus`)
                setSelected([])
                setDeleteOpen(false)
              }}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <ProtoToaster />
    </PageContainer>
  )
}
