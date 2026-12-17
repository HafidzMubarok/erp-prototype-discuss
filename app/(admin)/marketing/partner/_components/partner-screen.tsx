"use client"

import { useMemo, useState } from "react"
import { RiAddLine, RiDeleteBinLine, RiEditLine, RiSearchLine } from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { StatCard, StatGrid } from "@/components/layout/stat-card"
import { formatDate, formatNumber, formatRupiah, formatRupiahOrDash } from "@/lib/format"
import {
  PARTNER_COOPERATIONS,
  PARTNER_PLATFORMS,
  PARTNER_STATUSES,
  PARTNER_TYPES,
  partners as seedPartners,
  TEAM,
  type Partner,
  type PartnerCooperation,
  type PartnerStatus,
  type PartnerType,
} from "@/lib/mock/marketing"
import { ConfirmDialog } from "../../_components/kit/confirm-dialog"
import { Field } from "../../_components/kit/field"
import { OptionSelect } from "../../_components/kit/option-select"
import { PageSizeSelect, Pager } from "../../_components/kit/pager"
import { ProtoToastProvider, useProtoToast } from "../../_components/kit/proto-toast"
import { RowMenu } from "../../_components/kit/row-menu"
import { TabFilter } from "../../_components/kit/tab-filter"

const typeLabel = (v: string) => PARTNER_TYPES.find((t) => t.value === v)?.label ?? v
const coopLabel = (v: string) => PARTNER_COOPERATIONS.find((t) => t.value === v)?.label ?? v
const picName = (email: string | null) => TEAM.find((t) => t.email === email)?.name ?? null
const statusOptions = PARTNER_STATUSES.map((s) => ({ value: s.value, label: s.label }))
const typeOptions = PARTNER_TYPES.map((s) => ({ value: s.value, label: s.label }))
const coopOptions = PARTNER_COOPERATIONS.map((s) => ({ value: s.value, label: s.label }))
const picOptions = TEAM.map((t) => ({ value: t.email, label: t.name }))
const NO_PLATFORM = "__none"
const platformOptions = [{ value: NO_PLATFORM, label: "Tanpa platform" }, ...PARTNER_PLATFORMS.map((p) => ({ value: p, label: p }))]

function formatPeriod(start: string | null, end: string | null) {
  if (start && end) return `${formatDate(start)} – ${formatDate(end)}`
  if (start) return `Mulai ${formatDate(start)}`
  if (end) return `Sampai ${formatDate(end)}`
  return "-"
}

export function PartnerScreen() {
  return (
    <ProtoToastProvider>
      <PartnerContent />
    </ProtoToastProvider>
  )
}

function PartnerContent() {
  const toast = useProtoToast()
  const [items, setItems] = useState<Partner[]>(seedPartners)
  const [status, setStatus] = useState("all")
  const [type, setType] = useState("")
  const [pic, setPic] = useState("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [dialog, setDialog] = useState<{ item?: Partner } | null>(null)
  const [toDelete, setToDelete] = useState<Partner | null>(null)

  const query = search.trim().toLowerCase()
  const searched = useMemo(
    () =>
      items.filter(
        (p) =>
          (!query || p.name.toLowerCase().includes(query) || (p.handle ?? "").toLowerCase().includes(query)) &&
          (!type || p.type === type) &&
          (!pic || p.picEmail === pic),
      ),
    [items, query, type, pic],
  )
  const count = (key: string) => (key === "all" ? searched.length : searched.filter((p) => p.status === key).length)
  const filtered = searched.filter((p) => status === "all" || p.status === status)
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)

  const running = items.filter((p) => p.status === "deal")
  const contractTotal = items.filter((p) => p.status === "deal" || p.status === "done").reduce((sum, p) => sum + (p.contractValue ?? 0), 0)

  const reset = () => setPage(1)

  return (
    <PageContainer>
      <PageHeader
        title="Partner"
        description="Influencer, komunitas, bisnis, dan media yang bekerja sama lewat kontrak: dari prospek sampai selesai (data contoh)."
        actions={
          <Button onClick={() => setDialog({})}>
            <RiAddLine />
            Tambah partner
          </Button>
        }
      />

      <StatGrid>
        <StatCard tone="primary" label="Total partner" value={formatNumber(items.length)} subLabel="Semua tahap" />
        <StatCard label="Deal berjalan" value={formatNumber(running.length)} subLabel="Kontrak aktif" />
        <StatCard label="Negosiasi" value={formatNumber(items.filter((p) => p.status === "negotiation").length)} subLabel="Menunggu kesepakatan" />
        <StatCard label="Nilai kontrak" value={formatRupiah(contractTotal)} subLabel="Deal + Selesai" size="money" />
      </StatGrid>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Partner</CardTitle>
          <p className="text-sm text-muted-foreground">Satu deal aktif per partner. Riwayat deal sebelumnya cukup ditulis di catatan.</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <TabFilter
            label="Status partner"
            value={status}
            onChange={(v) => {
              setStatus(v)
              reset()
            }}
            options={[{ key: "all", label: "Semua", count: count("all") }, ...PARTNER_STATUSES.map((s) => ({ key: s.value, label: s.label, count: count(s.value) }))]}
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1 sm:max-w-64">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input aria-label="Cari partner" placeholder="Cari nama atau handle" value={search} onChange={(e) => { setSearch(e.target.value); reset() }} className="bg-card pl-8" />
            </div>
            <OptionSelect ariaLabel="Filter tipe" value={type} onChange={(v) => { setType(v); reset() }} options={[{ value: "", label: "Semua tipe" }, ...typeOptions]} placeholder="Tipe" className="w-full sm:w-40" />
            <OptionSelect ariaLabel="Filter PIC" value={pic} onChange={(v) => { setPic(v); reset() }} options={[{ value: "", label: "Semua PIC" }, ...picOptions]} placeholder="PIC" className="w-full sm:w-44" />
            <PageSizeSelect value={pageSize} onChange={(n) => { setPageSize(n); reset() }} className="w-32 sm:ml-auto" />
          </div>

          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Partner</TableHead>
                  <TableHead>Kerja sama</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Nilai kontrak</TableHead>
                  <TableHead>Periode</TableHead>
                  <TableHead>PIC</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                      Tidak ada partner yang cocok.
                    </TableCell>
                  </TableRow>
                )}
                {rows.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="max-w-sm min-w-56 align-top whitespace-normal">
                      <div className="flex flex-col gap-0.5">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="font-medium">{p.name}</span>
                          <Badge variant="outline">{typeLabel(p.type)}</Badge>
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {[p.platform, p.handle, p.followers != null ? `${formatNumber(p.followers)} pengikut` : null, p.niche].filter(Boolean).join(" · ") || "Tanpa detail platform"}
                        </span>
                        {p.notes && <span className="line-clamp-2 text-xs text-foreground/80">{p.notes}</span>}
                      </div>
                    </TableCell>
                    <TableCell className="align-top whitespace-nowrap">{coopLabel(p.cooperation)}</TableCell>
                    <TableCell className="align-top">
                      <OptionSelect
                        size="sm"
                        ariaLabel={`Status ${p.name}`}
                        value={p.status}
                        options={statusOptions}
                        onChange={(v) => {
                          setItems((current) => current.map((x) => (x.id === p.id ? { ...x, status: v as PartnerStatus } : x)))
                          toast(`Status ${p.name} diubah (data contoh).`)
                        }}
                        className="w-36"
                      />
                    </TableCell>
                    <TableCell className="text-right align-top whitespace-nowrap tabular-nums">{formatRupiahOrDash(p.contractValue)}</TableCell>
                    <TableCell className="align-top whitespace-nowrap">{formatPeriod(p.contractStart, p.contractEnd)}</TableCell>
                    <TableCell className="align-top whitespace-nowrap">{picName(p.picEmail) ?? "-"}</TableCell>
                    <TableCell className="text-right align-top">
                      <RowMenu
                        label={`Aksi ${p.name}`}
                        items={[
                          { label: "Edit", icon: <RiEditLine />, onSelect: () => setDialog({ item: p }) },
                          { label: "Hapus", icon: <RiDeleteBinLine />, destructive: true, onSelect: () => setToDelete(p) },
                        ]}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pager page={page} pageSize={pageSize} total={filtered.length} onPage={setPage} />
        </CardContent>
      </Card>

      {dialog && (
        <PartnerDialog
          item={dialog.item}
          onClose={() => setDialog(null)}
          onSave={(draft) => {
            setItems((current) => (current.some((p) => p.id === draft.id) ? current.map((p) => (p.id === draft.id ? draft : p)) : [draft, ...current]))
            toast(dialog.item ? "Partner diperbarui (data contoh)." : "Partner ditambahkan (data contoh).")
            setDialog(null)
          }}
        />
      )}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Hapus partner?"
        description={toDelete ? `${toDelete.name} dihapus dari daftar. (Prototipe: data tidak disimpan.)` : ""}
        confirmLabel="Hapus"
        destructive
        onConfirm={() => {
          if (!toDelete) return
          setItems((current) => current.filter((p) => p.id !== toDelete.id))
          toast(`${toDelete.name} dihapus (data contoh).`)
        }}
      />
    </PageContainer>
  )
}

let created = 0

function PartnerDialog({ item, onClose, onSave }: { item?: Partner; onClose: () => void; onSave: (p: Partner) => void }) {
  const [name, setName] = useState(item?.name ?? "")
  const [type, setType] = useState<PartnerType>(item?.type ?? "influencer")
  const [cooperation, setCooperation] = useState<PartnerCooperation>(item?.cooperation ?? "endorse")
  const [platform, setPlatform] = useState(item?.platform ?? NO_PLATFORM)
  const [handle, setHandle] = useState(item?.handle ?? "")
  const [followers, setFollowers] = useState(item?.followers != null ? String(item.followers) : "")
  const [niche, setNiche] = useState(item?.niche ?? "")
  const [phone, setPhone] = useState(item?.phone ?? "")
  const [email, setEmail] = useState(item?.email ?? "")
  const [status, setStatus] = useState<PartnerStatus>(item?.status ?? "prospect")
  const [pic, setPic] = useState(item?.picEmail ?? "")
  const [value, setValue] = useState(item?.contractValue != null ? String(item.contractValue) : "")
  const [start, setStart] = useState(item?.contractStart ?? "")
  const [end, setEnd] = useState(item?.contractEnd ?? "")
  const [notes, setNotes] = useState(item?.notes ?? "")
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = () => {
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = "Nama wajib diisi."
    if (start && end && end < start) next.end = "Akhir kontrak tidak boleh sebelum mulai."
    if (value && Number(value) < 0) next.value = "Nilai tidak boleh negatif."
    setErrors(next)
    if (Object.keys(next).length) return
    created += 1
    onSave({
      id: item?.id ?? `pt-new-${created}`,
      name: name.trim(),
      type,
      platform: platform === NO_PLATFORM ? null : platform,
      handle: handle.trim() || null,
      followers: followers.trim() === "" ? null : Number(followers),
      niche: niche.trim() || null,
      phone: phone.trim() || null,
      email: email.trim() || null,
      cooperation,
      status,
      contractValue: value.trim() === "" ? null : Number(value),
      contractStart: start || null,
      contractEnd: end || null,
      picEmail: pic || null,
      notes: notes.trim() || null,
    })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{item ? "Edit Partner" : "Tambah Partner"}</DialogTitle>
          <DialogDescription>Satu deal aktif per partner. Riwayat deal sebelumnya cukup ditulis di catatan.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Nama" htmlFor="pt-name" required error={errors.name} className="sm:col-span-2">
            <Input id="pt-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama influencer / komunitas / bisnis" className="bg-card" />
          </Field>
          <Field label="Tipe" htmlFor="pt-type" required>
            <OptionSelect id="pt-type" ariaLabel="Tipe" value={type} onChange={(v) => setType(v as PartnerType)} options={typeOptions} className="w-full" />
          </Field>
          <Field label="Jenis kerja sama" htmlFor="pt-coop" required>
            <OptionSelect id="pt-coop" ariaLabel="Jenis kerja sama" value={cooperation} onChange={(v) => setCooperation(v as PartnerCooperation)} options={coopOptions} className="w-full" />
          </Field>
          <Field label="Platform" htmlFor="pt-platform">
            <OptionSelect id="pt-platform" ariaLabel="Platform" value={platform} onChange={setPlatform} options={platformOptions} className="w-full" />
          </Field>
          <Field label="Handle / nama akun" htmlFor="pt-handle">
            <Input id="pt-handle" value={handle} onChange={(e) => setHandle(e.target.value)} className="bg-card" />
          </Field>
          <Field label="Jumlah pengikut" htmlFor="pt-followers">
            <Input id="pt-followers" type="number" inputMode="numeric" min={0} value={followers} onChange={(e) => setFollowers(e.target.value)} className="bg-card" />
          </Field>
          <Field label="Niche" htmlFor="pt-niche">
            <Input id="pt-niche" value={niche} onChange={(e) => setNiche(e.target.value)} className="bg-card" />
          </Field>
          <Field label="No HP" htmlFor="pt-phone">
            <Input id="pt-phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="bg-card" />
          </Field>
          <Field label="Email" htmlFor="pt-email">
            <Input id="pt-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-card" />
          </Field>
          <Field label="Status" htmlFor="pt-status" required>
            <OptionSelect id="pt-status" ariaLabel="Status" value={status} onChange={(v) => setStatus(v as PartnerStatus)} options={statusOptions} className="w-full" />
          </Field>
          <Field label="PIC" htmlFor="pt-pic">
            <OptionSelect id="pt-pic" ariaLabel="PIC" value={pic} onChange={setPic} options={[{ value: "", label: "Tanpa PIC" }, ...picOptions]} placeholder="Pilih PIC" className="w-full" />
          </Field>
          <Field label="Nilai kontrak (Rp)" htmlFor="pt-value" error={errors.value}>
            <Input id="pt-value" type="number" inputMode="numeric" min={0} value={value} onChange={(e) => setValue(e.target.value)} className="bg-card" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Mulai kontrak" htmlFor="pt-start">
              <Input id="pt-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} className="bg-card" />
            </Field>
            <Field label="Akhir kontrak" htmlFor="pt-end" error={errors.end}>
              <Input id="pt-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="bg-card" />
            </Field>
          </div>
          <Field label="Catatan" htmlFor="pt-notes" className="sm:col-span-2">
            <Textarea id="pt-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="bg-card" />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={submit}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
