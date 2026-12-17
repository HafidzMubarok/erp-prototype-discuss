"use client"

import { useMemo, useState } from "react"
import { RiCheckLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatRupiah } from "@/lib/format"
import {
  SOURCE_LABEL,
  TODAY,
  dayString,
  formatPeriodLabel,
  getMemberPool,
  planByName,
  type BillingMember,
  type Invoice,
} from "@/lib/mock/billing"
import { InvoiceFormFields, useInvoiceForm } from "../../_components/invoice-form"
import { protoToast } from "../../_components/prototype"
import { Hint } from "../../_components/invoice-parts"

const dialogClass = "max-h-[90dvh] overflow-y-auto sm:max-w-lg"

/** "Edit Invoice": plan, type, Potongan / jumlah, due date and notes of an unpaid invoice. */
export function EditInvoiceDialog({
  invoice,
  open,
  onOpenChange,
  onSave,
}: {
  invoice: Invoice
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (patch: Partial<Invoice>) => void
}) {
  const form = useInvoiceForm({
    planName: invoice.planName,
    subscriptionType: invoice.subscriptionType,
    planPrice: invoice.planPrice,
    amount: String(invoice.amount),
    dueDate: invoice.dueDate,
    notes: invoice.notes ?? "",
  })
  const [syncExpiry, setSyncExpiry] = useState(false)
  const [error, setError] = useState("")
  const { state } = form

  function submit() {
    if (!state.dueDate) return setError("Jatuh tempo wajib diisi")
    if (form.amountValue < 0) return setError("Jumlah tidak valid")
    onSave({
      planName: state.planName,
      planPrice: state.planPrice,
      subscriptionType: state.subscriptionType,
      amount: form.amountValue,
      dueDate: state.dueDate,
      notes: state.notes.trim() || null,
      ...(syncExpiry ? { memberExpiredAt: state.dueDate } : {}),
    })
    protoToast(`Invoice ${invoice.invoiceNumber} diperbarui`)
    onOpenChange(false)
  }

  const dueMoved = state.dueDate !== invoice.dueDate
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={dialogClass}>
        <DialogHeader>
          <DialogTitle>Edit Invoice — {invoice.invoiceNumber}</DialogTitle>
          <DialogDescription>
            {invoice.memberName} · {formatPeriodLabel(invoice.periodMonth, invoice.periodYear)}
          </DialogDescription>
        </DialogHeader>
        <InvoiceFormFields form={form} idPrefix="edit" />
        {dueMoved && (
          <label className="flex items-start gap-2 rounded-lg border bg-muted/40 p-3 text-sm">
            <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={syncExpiry} onChange={(e) => setSyncExpiry(e.target.checked)} />
            <span>
              Samakan expired member dengan jatuh tempo baru
              <Hint>Menandai invoice Lunas tidak memperpanjang expired member otomatis; ubah di sini bila perlu.</Hint>
            </span>
          </label>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={submit}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** "Buat Invoice": pick a member, then fill the invoice of the shown period. */
export function CreateInvoiceDialog({
  month,
  year,
  open,
  onOpenChange,
  onCreate,
}: {
  month: number
  year: number
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (member: BillingMember, values: { planName: Invoice["planName"]; planPrice: number; subscriptionType: Invoice["subscriptionType"]; amount: number; dueDate: string; notes: string | null }) => void
}) {
  const [query, setQuery] = useState("")
  const [member, setMember] = useState<BillingMember | null>(null)
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return []
    return getMemberPool()
      .filter((m) => m.name.toLowerCase().includes(q) || m.email.includes(q))
      .slice(0, 5)
  }, [query])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={dialogClass}>
        <DialogHeader>
          <DialogTitle>Buat Invoice — {formatPeriodLabel(month, year)}</DialogTitle>
          <DialogDescription>Invoice manual untuk member yang belum masuk hasil Generate.</DialogDescription>
        </DialogHeader>
        {member ? (
          <CreateFields
            key={member.id}
            member={member}
            month={month}
            year={year}
            onBack={() => setMember(null)}
            onCancel={() => onOpenChange(false)}
            onSubmit={(values) => {
              onCreate(member, values)
              protoToast(`Invoice untuk ${member.name} dibuat`)
              onOpenChange(false)
              setMember(null)
              setQuery("")
            }}
          />
        ) : (
          <div className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="ci-member">Cari member</Label>
              <Input id="ci-member" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nama atau email..." autoComplete="off" />
            </div>
            {query.trim().length >= 2 && matches.length === 0 && <Hint>Tidak ada member yang cocok.</Hint>}
            <ul className="grid gap-1">
              {matches.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => setMember(m)}
                    className="flex w-full flex-col rounded-lg border px-3 py-2 text-left transition-colors hover:bg-accent"
                  >
                    <span className="text-sm font-medium">{m.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {m.email} · {m.planName} · {SOURCE_LABEL[m.source]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Batal
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function CreateFields({
  member,
  month,
  year,
  onBack,
  onCancel,
  onSubmit,
}: {
  member: BillingMember
  month: number
  year: number
  onBack: () => void
  onCancel: () => void
  onSubmit: (values: { planName: Invoice["planName"]; planPrice: number; subscriptionType: Invoice["subscriptionType"]; amount: number; dueDate: string; notes: string | null }) => void
}) {
  const form = useInvoiceForm({
    planName: member.planName,
    subscriptionType: member.subscriptionType,
    planPrice: planByName(member.planName).price,
    dueDate: dayString(year, month, 28),
  })
  const [error, setError] = useState("")
  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{member.name}</p>
          <p className="truncate text-xs text-muted-foreground">{member.email}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onBack}>
          Ganti
        </Button>
      </div>
      <InvoiceFormFields form={form} idPrefix="create" />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button
          onClick={() => {
            if (!form.state.dueDate) return setError("Jatuh tempo wajib diisi")
            onSubmit({
              planName: form.state.planName,
              planPrice: form.state.planPrice,
              subscriptionType: form.state.subscriptionType,
              amount: form.amountValue,
              dueDate: form.state.dueDate,
              notes: form.state.notes.trim() || null,
            })
          }}
        >
          Buat Invoice
        </Button>
      </DialogFooter>
    </div>
  )
}

/** "Diskon": the period's annual discount and promo, applied to unpaid invoices. */
export function PeriodConfigDialog({
  month,
  year,
  unpaidCount,
  open,
  onOpenChange,
}: {
  month: number
  year: number
  unpaidCount: number
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [annualMonths, setAnnualMonths] = useState("2")
  const [promoPercent, setPromoPercent] = useState("")
  const [promoLabel, setPromoLabel] = useState("")
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={dialogClass}>
        <DialogHeader>
          <DialogTitle>Diskon — {formatPeriodLabel(month, year)}</DialogTitle>
          <DialogDescription>Aturan Potongan untuk invoice yang di-generate pada periode ini.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="pc-annual">Diskon langganan Tahunan (bulan gratis)</Label>
            <Input id="pc-annual" type="number" min={0} max={11} value={annualMonths} onChange={(e) => setAnnualMonths(e.target.value)} placeholder="0" />
            <Hint>Harga Tahunan = harga paket × 12 − (harga paket × bulan gratis).</Hint>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="pc-promo">Diskon promo (%)</Label>
            <Input id="pc-promo" type="number" min={0} max={100} value={promoPercent} onChange={(e) => setPromoPercent(e.target.value)} placeholder="0" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="pc-label">Label promo (opsional)</Label>
            <Input id="pc-label" value={promoLabel} onChange={(e) => setPromoLabel(e.target.value)} placeholder="Contoh: Promo akhir tahun" />
          </div>
        </div>
        <DialogFooter className="sm:flex-wrap">
          <Button
            variant="outline"
            onClick={() => {
              setAnnualMonths("2")
              setPromoPercent("")
              setPromoLabel("")
              protoToast("Diskon periode dikembalikan ke bawaan")
            }}
          >
            Reset
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              protoToast(`Diskon diterapkan ke ${unpaidCount} invoice belum lunas`)
              onOpenChange(false)
            }}
          >
            Terapkan ke {unpaidCount} invoice belum lunas
          </Button>
          <Button
            onClick={() => {
              protoToast("Pengaturan diskon periode disimpan")
              onOpenChange(false)
            }}
          >
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Asked when an invoice is marked Lunas: payment day and an optional proof (file name or link). */
export function PaymentProofDialog({
  invoice,
  open,
  onOpenChange,
  onConfirm,
}: {
  invoice: Invoice
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (paidAt: string, proof: string | null) => void
}) {
  const [paidAt, setPaidAt] = useState(TODAY)
  const [fileName, setFileName] = useState("")
  const [link, setLink] = useState("")
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={dialogClass}>
        <DialogHeader>
          <DialogTitle>Bukti Pembayaran — {invoice.invoiceNumber}</DialogTitle>
          <DialogDescription>
            {invoice.memberName} · {formatRupiah(invoice.amount)}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="pp-date">Tanggal pembayaran</Label>
            <Input id="pp-date" type="date" max={TODAY} value={paidAt} onChange={(e) => setPaidAt(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="pp-file">Bukti pembayaran (opsional)</Label>
            <Input id="pp-file" type="file" accept="image/*,application/pdf" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="pp-link">Atau tautan bukti</Label>
            <Input id="pp-link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://contoh.example/bukti..." />
          </div>
          <Hint>Menandai Lunas tidak memperpanjang expired member otomatis. Atur tanggal expired di Edit Member atau Kalender.</Hint>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button
            disabled={!paidAt}
            onClick={() => {
              onConfirm(paidAt, fileName || link || null)
              onOpenChange(false)
            }}
          >
            <RiCheckLine /> Tandai Lunas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

