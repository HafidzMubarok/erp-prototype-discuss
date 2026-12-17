"use client"

import { useMemo, useState } from "react"
import { RiAddLine, RiDeleteBinLine, RiEditLine, RiEyeLine, RiFileCopyLine, RiLinkUnlinkM, RiSearchLine } from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import { formatDate } from "@/lib/format"
import {
  AFFILIATE_MEMBER_STATUSES,
  AFFILIATE_NO_MEMBER_STATUSES,
  AFFILIATE_STATUSES,
  affiliates as seedAffiliates,
  linkableMembers,
  REFERRAL_BASE,
  type Affiliate,
  type AffiliateMember,
  type AffiliateMemberStatus,
  type AffiliateStatus,
} from "@/lib/mock/marketing"
import { ConfirmDialog } from "../../_components/kit/confirm-dialog"
import { Field } from "../../_components/kit/field"
import { OptionSelect } from "../../_components/kit/option-select"
import { PageSizeSelect, Pager } from "../../_components/kit/pager"
import { ProtoToastProvider, useProtoToast } from "../../_components/kit/proto-toast"
import { RowMenu } from "../../_components/kit/row-menu"
import { TabFilter } from "../../_components/kit/tab-filter"

const STATUS_TONE: Record<AffiliateStatus, StatusTone> = { contacted: "neutral", active: "success", inactive: "neutral", "not-interested": "danger" }
const MEMBER_TONE: Record<AffiliateMemberStatus, StatusTone> = { trial: "neutral", active: "success", expired: "danger" }
const statusLabel = (s: string) => AFFILIATE_STATUSES.find((x) => x.value === s)?.label ?? s
const memberStatusLabel = (s: string) => AFFILIATE_MEMBER_STATUSES.find((x) => x.value === s)?.label ?? s
const referralLink = (code: string) => `${REFERRAL_BASE}${code}`
const statusOptions = AFFILIATE_STATUSES.map((s) => ({ value: s.value, label: s.label }))

export function AffiliateScreen() {
  return (
    <ProtoToastProvider>
      <AffiliateContent />
    </ProtoToastProvider>
  )
}

function AffiliateContent() {
  const toast = useProtoToast()
  const [items, setItems] = useState<Affiliate[]>(seedAffiliates)
  const [status, setStatus] = useState("all")
  const [search, setSearch] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [dialog, setDialog] = useState<{ item?: Affiliate } | null>(null)
  const [toDelete, setToDelete] = useState<Affiliate | null>(null)

  const query = search.trim().toLowerCase()
  const searched = useMemo(
    () =>
      items.filter((a) => {
        if (query && ![a.name, a.phone, a.email, a.socialHandle, a.referralCode].some((v) => v?.toLowerCase().includes(query))) return false
        if (from && (!a.joinedAt || a.joinedAt < from)) return false
        if (to && (!a.joinedAt || a.joinedAt > to)) return false
        return true
      }),
    [items, query, from, to],
  )
  const counts = (key: string) => (key === "all" ? searched.length : searched.filter((a) => a.status === key).length)
  const filtered = searched.filter((a) => status === "all" || a.status === status)
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const detail = items.find((a) => a.id === detailId) ?? null

  const copy = (code: string) => {
    void navigator.clipboard?.writeText(referralLink(code))
    toast("Link referral disalin.")
  }

  const save = (draft: Affiliate) => {
    setItems((current) => (current.some((a) => a.id === draft.id) ? current.map((a) => (a.id === draft.id ? draft : a)) : [draft, ...current]))
    setDialog(null)
    toast(dialog?.item ? "Affiliate diperbarui (data contoh)." : "Affiliate ditambahkan (data contoh).")
  }

  const patchMembers = (id: string, fn: (members: AffiliateMember[]) => AffiliateMember[]) =>
    setItems((current) => current.map((a) => (a.id === id ? { ...a, members: fn(a.members) } : a)))

  return (
    <PageContainer>
      <PageHeader
        title="Affiliate"
        description="Catat affiliate dan member yang mereka bawa. Dicatat manual: tanpa pelacakan otomatis dan tanpa komisi (data contoh)."
        actions={
          <Button onClick={() => setDialog({})}>
            <RiAddLine />
            Tambah affiliate
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Daftar Affiliate</CardTitle>
          <p className="text-sm text-muted-foreground">Klik affiliate untuk melihat dan menautkan member yang dibawanya.</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <TabFilter
            label="Status affiliate"
            value={status}
            onChange={(v) => {
              setStatus(v)
              setPage(1)
            }}
            options={[{ key: "all", label: "Semua", count: counts("all") }, ...AFFILIATE_STATUSES.map((s) => ({ key: s.value, label: s.label, count: counts(s.value) }))]}
          />
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1 lg:max-w-72">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input aria-label="Cari affiliate" placeholder="Cari nama, kontak, atau kode" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} className="bg-card pl-8" />
            </div>
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="shrink-0 text-sm text-muted-foreground">Bergabung</span>
              <Input type="date" aria-label="Bergabung dari" value={from} max={to || undefined} onChange={(e) => { setFrom(e.target.value); setPage(1) }} className="min-w-0 flex-1 bg-card lg:w-40 lg:flex-none" />
              <span className="text-muted-foreground">–</span>
              <Input type="date" aria-label="Bergabung sampai" value={to} min={from || undefined} onChange={(e) => { setTo(e.target.value); setPage(1) }} className="min-w-0 flex-1 bg-card lg:w-40 lg:flex-none" />
            </div>
            <PageSizeSelect value={pageSize} onChange={(n) => { setPageSize(n); setPage(1) }} className="w-32 lg:ml-auto" />
          </div>

          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama &amp; kontak</TableHead>
                  <TableHead>Kode</TableHead>
                  <TableHead>Link referral</TableHead>
                  <TableHead>Member</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Bergabung</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                      Tidak ada affiliate yang cocok.
                    </TableCell>
                  </TableRow>
                )}
                {rows.map((a) => (
                  <TableRow key={a.id} className="cursor-pointer" onClick={() => setDetailId(a.id)}>
                    <TableCell className="max-w-sm min-w-56 align-top whitespace-normal">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium">{a.name}</span>
                        <span className="text-xs text-muted-foreground">{[a.phone, a.email, a.socialHandle].filter(Boolean).join(" · ") || "Tanpa kontak"}</span>
                        {a.notes && <span className="line-clamp-2 text-xs text-foreground/80">{a.notes}</span>}
                      </div>
                    </TableCell>
                    <TableCell className="align-top font-mono whitespace-nowrap">{a.referralCode}</TableCell>
                    <TableCell className="max-w-56 align-top" onClick={(e) => e.stopPropagation()}>
                      <span className="flex items-center gap-1">
                        <span className="truncate text-xs text-foreground/80" title={referralLink(a.referralCode)}>
                          {referralLink(a.referralCode)}
                        </span>
                        <Button variant="ghost" size="icon-xs" aria-label={`Salin link referral ${a.name}`} onClick={() => copy(a.referralCode)}>
                          <RiFileCopyLine />
                        </Button>
                      </span>
                    </TableCell>
                    <TableCell className="align-top tabular-nums">{a.members.length}</TableCell>
                    <TableCell className="align-top">
                      <StatusBadge tone={STATUS_TONE[a.status]}>{statusLabel(a.status)}</StatusBadge>
                    </TableCell>
                    <TableCell className="align-top whitespace-nowrap">{a.joinedAt ? formatDate(a.joinedAt) : "-"}</TableCell>
                    <TableCell className="text-right align-top" onClick={(e) => e.stopPropagation()}>
                      <RowMenu
                        label={`Aksi ${a.name}`}
                        items={[
                          { label: "Lihat detail", icon: <RiEyeLine />, onSelect: () => setDetailId(a.id) },
                          { label: "Edit", icon: <RiEditLine />, onSelect: () => setDialog({ item: a }) },
                          { label: "Hapus", icon: <RiDeleteBinLine />, destructive: true, onSelect: () => setToDelete(a) },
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

      <DetailSheet
        affiliate={detail}
        onClose={() => setDetailId(null)}
        onEdit={(a) => setDialog({ item: a })}
        onCopy={copy}
        onUnlink={(a, member) => {
          patchMembers(a.id, (list) => list.filter((m) => m.id !== member.id))
          toast(`${member.name} dilepas dari ${a.name}.`)
        }}
        onLink={(a, member) => {
          patchMembers(a.id, (list) => [...list, member])
          toast(`${member.name} ditautkan ke ${a.name}.`)
        }}
      />
      {dialog && <AffiliateDialog item={dialog.item} existingCodes={items.filter((a) => a.id !== dialog.item?.id).map((a) => a.referralCode)} onClose={() => setDialog(null)} onSave={save} />}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Hapus affiliate?"
        description={
          toDelete
            ? `${toDelete.name} dihapus dari daftar.${toDelete.members.length > 0 ? ` Tautan ${toDelete.members.length} member dilepas.` : ""} Kode ${toDelete.referralCode} tetap tidak bisa dipakai ulang. (Prototipe: data tidak disimpan.)`
            : ""
        }
        confirmLabel="Hapus"
        destructive
        onConfirm={() => {
          if (!toDelete) return
          setItems((current) => current.filter((a) => a.id !== toDelete.id))
          setDetailId((cur) => (cur === toDelete.id ? null : cur))
          toast(`${toDelete.name} dihapus (data contoh).`)
        }}
      />
    </PageContainer>
  )
}

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="text-sm break-words">{children}</div>
    </div>
  )
}

function DetailSheet({
  affiliate,
  onClose,
  onEdit,
  onCopy,
  onUnlink,
  onLink,
}: {
  affiliate: Affiliate | null
  onClose: () => void
  onEdit: (a: Affiliate) => void
  onCopy: (code: string) => void
  onUnlink: (a: Affiliate, m: AffiliateMember) => void
  onLink: (a: Affiliate, m: AffiliateMember) => void
}) {
  const [search, setSearch] = useState("")
  const blocked = affiliate ? AFFILIATE_NO_MEMBER_STATUSES.includes(affiliate.status) : false
  const linkedIds = new Set(affiliate?.members.map((m) => m.id))
  const q = search.trim().toLowerCase()
  const results = q ? linkableMembers.filter((m) => !linkedIds.has(m.id) && (m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q))) : []

  return (
    <Sheet open={!!affiliate} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 sm:max-w-lg">
        <SheetHeader className="border-b pr-12">
          <SheetTitle className="text-lg">{affiliate?.name ?? "Affiliate"}</SheetTitle>
          <SheetDescription>{affiliate ? `Kode ${affiliate.referralCode}` : "Detail affiliate"}</SheetDescription>
        </SheetHeader>
        {affiliate && (
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailField label="Status">
                <StatusBadge tone={STATUS_TONE[affiliate.status]}>{statusLabel(affiliate.status)}</StatusBadge>
              </DetailField>
              <DetailField label="Bergabung">{affiliate.joinedAt ? formatDate(affiliate.joinedAt) : "-"}</DetailField>
              <DetailField label="No HP / WhatsApp">{affiliate.phone ?? "-"}</DetailField>
              <DetailField label="Email">{affiliate.email ?? "-"}</DetailField>
              <DetailField label="Akun sosmed">{affiliate.socialHandle ?? "-"}</DetailField>
              <DetailField label="Link referral">
                <span className="flex items-center gap-1">
                  <span className="truncate">{referralLink(affiliate.referralCode)}</span>
                  <Button variant="ghost" size="icon-xs" aria-label="Salin link referral" onClick={() => onCopy(affiliate.referralCode)}>
                    <RiFileCopyLine />
                  </Button>
                </span>
              </DetailField>
            </div>
            {affiliate.notes && (
              <DetailField label="Catatan">
                <p className="whitespace-pre-line">{affiliate.notes}</p>
              </DetailField>
            )}

            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold">Member dibawa ({affiliate.members.length})</h3>
              {affiliate.members.length === 0 ? (
                <p className="rounded-lg border border-dashed py-6 text-center text-sm text-muted-foreground">Belum ada member yang ditautkan</p>
              ) : (
                <ul className="flex flex-col divide-y rounded-lg border bg-card">
                  {affiliate.members.map((m) => (
                    <li key={m.id} className="flex items-center gap-2 p-3">
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-sm font-medium">{m.name}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {m.email} · ditautkan {formatDate(m.linkedAt)}
                        </span>
                      </div>
                      <StatusBadge tone={MEMBER_TONE[m.status]}>{memberStatusLabel(m.status)}</StatusBadge>
                      <Button variant="ghost" size="icon-sm" aria-label={`Lepas tautan ${m.name}`} onClick={() => onUnlink(affiliate, m)}>
                        <RiLinkUnlinkM />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold">Tautkan member</h3>
              {blocked ? (
                <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">
                  Affiliate berstatus {statusLabel(affiliate.status)} belum bisa ditautkan ke member. Ubah statusnya ke Aktif lewat Edit dulu.
                </p>
              ) : (
                <>
                  <Input aria-label="Cari member" placeholder="Cari nama atau email member" value={search} onChange={(e) => setSearch(e.target.value)} className="bg-card" />
                  {q && results.length === 0 && <p className="text-sm text-muted-foreground">Member tidak ditemukan atau sudah tertaut.</p>}
                  <ul className="flex flex-col divide-y rounded-lg border bg-card empty:hidden">
                    {results.map((m) => (
                      <li key={m.id} className="flex items-center gap-2 p-3">
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-sm font-medium">{m.name}</span>
                          <span className="truncate text-xs text-muted-foreground">{m.email}</span>
                        </div>
                        <Badge variant="outline">{memberStatusLabel(m.status)}</Badge>
                        <Button
                          size="sm"
                          onClick={() => {
                            onLink(affiliate, { ...m, linkedAt: "2026-12-17" })
                            setSearch("")
                          }}
                        >
                          Tautkan
                        </Button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        )}
        {affiliate && (
          <div className="flex gap-2 border-t p-4">
            <Button variant="outline" className="flex-1" onClick={() => onEdit(affiliate)}>
              <RiEditLine />
              Edit
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

function AffiliateDialog({
  item,
  existingCodes,
  onClose,
  onSave,
}: {
  item?: Affiliate
  existingCodes: string[]
  onClose: () => void
  onSave: (a: Affiliate) => void
}) {
  const [name, setName] = useState(item?.name ?? "")
  const [phone, setPhone] = useState(item?.phone ?? "")
  const [email, setEmail] = useState(item?.email ?? "")
  const [social, setSocial] = useState(item?.socialHandle ?? "")
  const [code, setCode] = useState(item?.referralCode ?? "")
  const [status, setStatus] = useState<AffiliateStatus>(item?.status ?? "contacted")
  const [joinedAt, setJoinedAt] = useState(item?.joinedAt ?? "2026-12-17")
  const [notes, setNotes] = useState(item?.notes ?? "")
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = () => {
    const next: Record<string, string> = {}
    const normalized = code.trim().toUpperCase()
    if (!name.trim()) next.name = "Nama wajib diisi."
    if (!/^[A-Z0-9-]{3,32}$/.test(normalized)) next.code = "Kode 3–32 karakter: huruf, angka, dan tanda -."
    else if (existingCodes.includes(normalized)) next.code = "Kode referral sudah dipakai."
    if (status === "active" && !joinedAt) next.joinedAt = "Tanggal bergabung wajib untuk affiliate Aktif."
    if (item && item.members.length > 0 && AFFILIATE_NO_MEMBER_STATUSES.includes(status)) next.status = "Affiliate yang punya member tidak bisa berstatus Dihubungi atau Tidak tertarik. Lepas tautan membernya dulu."
    setErrors(next)
    if (Object.keys(next).length) return
    onSave({
      id: item?.id ?? `af-new-${normalized}`,
      name: name.trim(),
      phone: phone.trim() || null,
      email: email.trim() || null,
      socialHandle: social.trim() || null,
      referralCode: normalized,
      status,
      joinedAt: status === "active" ? joinedAt : null,
      notes: notes.trim() || null,
      members: item?.members ?? [],
    })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{item ? "Edit Affiliate" : "Tambah Affiliate"}</DialogTitle>
          <DialogDescription>Dicatat manual: tanpa pelacakan otomatis dan tanpa komisi.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Field label="Nama" htmlFor="af-name" required error={errors.name}>
            <Input id="af-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama affiliate" className="bg-card" />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="No HP / WhatsApp" htmlFor="af-phone">
              <Input id="af-phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" className="bg-card" />
            </Field>
            <Field label="Email" htmlFor="af-email">
              <Input id="af-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@contoh.example" className="bg-card" />
            </Field>
          </div>
          <Field label="Akun sosmed" htmlFor="af-social">
            <Input id="af-social" value={social} onChange={(e) => setSocial(e.target.value)} placeholder="Contoh: @namaakun" className="bg-card" />
          </Field>
          <Field label="Kode referral" htmlFor="af-code" required error={errors.code} hint="Huruf, angka, dan tanda -. Disimpan huruf besar dan harus unik. Link referral dibuat otomatis dari kode ini.">
            <Input id="af-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Contoh: BUDI-PROMO10" aria-invalid={!!errors.code} className="bg-card font-mono" />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Status" htmlFor="af-status" required error={errors.status}>
              <OptionSelect id="af-status" ariaLabel="Status" value={status} onChange={(v) => setStatus(v as AffiliateStatus)} options={statusOptions} className="w-full" />
            </Field>
            {status === "active" && (
              <Field label="Tanggal bergabung" htmlFor="af-joined" required error={errors.joinedAt}>
                <Input id="af-joined" type="date" value={joinedAt} onChange={(e) => setJoinedAt(e.target.value)} className="bg-card" />
              </Field>
            )}
          </div>
          <Field label="Catatan" htmlFor="af-notes">
            <Textarea id="af-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="bg-card" />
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
