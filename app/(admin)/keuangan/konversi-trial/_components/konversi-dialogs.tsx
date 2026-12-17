"use client"

import { useMemo, useState } from "react"
import { RiCheckLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatRupiah } from "@/lib/format"
import { TODAY, addDays, formatPeriodLabel, invoiceNumber, planByName, receiptNumber, type PlanName } from "@/lib/mock/billing"
import { trialMembers, type KonversiInvoice } from "@/lib/mock/konversi-trial"
import { InvoiceFormFields, useInvoiceForm } from "../../_components/invoice-form"
import { Hint } from "../../_components/invoice-parts"
import { protoToast } from "../../_components/prototype"

const dialogClass = "max-h-[90dvh] overflow-y-auto sm:max-w-lg"

type Person = { name: string; email: string; planName: PlanName }

/** "Konversi" action of a pending invoice: records payment, conversion day and the new expiry. */
export function CloseInvoiceDialog({
  row,
  open,
  onOpenChange,
  onConfirm,
}: {
  row: KonversiInvoice
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (patch: Partial<KonversiInvoice>) => void
}) {
  const months = row.subscriptionType === "tahunan" ? 12 : 1
  const [paidAt, setPaidAt] = useState(TODAY)
  const [conversionDate, setConversionDate] = useState(TODAY)
  const [expiredAt, setExpiredAt] = useState(addDays(TODAY, months * 30))
  const [proof, setProof] = useState("")
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={dialogClass}>
        <DialogHeader>
          <DialogTitle>Konversi {row.invoiceNumber}</DialogTitle>
          <DialogDescription>Tandai invoice sudah dibayar dan member beralih dari trial ke paket berbayar.</DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border bg-muted/40 px-3 py-2 text-sm">
          <div className="flex justify-between gap-3"><span className="text-muted-foreground">Member</span><span>{row.memberName}</span></div>
          <div className="flex justify-between gap-3"><span className="text-muted-foreground">Paket</span><span>{row.planName} ({row.subscriptionType === "tahunan" ? "Tahunan" : "Bulanan"})</span></div>
          <div className="flex justify-between gap-3 font-semibold"><span>Jumlah bayar</span><span className="tabular-nums">{formatRupiah(row.amount)}</span></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="cl-paid">Tanggal bayar</Label>
            <Input id="cl-paid" type="date" max={TODAY} value={paidAt} onChange={(e) => setPaidAt(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="cl-conv">Tanggal konversi</Label>
            <Input id="cl-conv" type="date" value={conversionDate} onChange={(e) => setConversionDate(e.target.value)} />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="cl-exp">Tanggal expired member</Label>
          <Input id="cl-exp" type="date" value={expiredAt} onChange={(e) => setExpiredAt(e.target.value)} />
          <Hint>Diisi otomatis dari tanggal konversi + masa langganan; ubah bila perlu.</Hint>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="cl-proof">Bukti pembayaran (opsional)</Label>
          <Input id="cl-proof" type="file" accept="image/*,application/pdf" onChange={(e) => setProof(e.target.files?.[0]?.name ?? "")} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button
            disabled={!paidAt || !conversionDate || !expiredAt}
            onClick={() => {
              // Prototype behaviour: only the row in this view changes.
              onConfirm({ status: "paid", paidAt, conversionDate, expiredAt, paymentProof: proof || null, receiptNumber: receiptNumber("KPAY", row.periodMonth, row.periodYear, 500 + Number(row.id.split("-").pop() ?? 1)) })
              protoToast(`${row.invoiceNumber} ditandai sudah bayar`)
              onOpenChange(false)
            }}
          >
            <RiCheckLine /> Konversi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** "Edit invoice" of a pending conversion invoice. */
export function EditKonversiDialog({
  row,
  open,
  onOpenChange,
  onSave,
}: {
  row: KonversiInvoice
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (patch: Partial<KonversiInvoice>) => void
}) {
  const form = useInvoiceForm({
    planName: row.planName,
    subscriptionType: row.subscriptionType,
    planPrice: row.planPrice,
    amount: String(row.amount),
    dueDate: row.dueDate,
  })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={dialogClass}>
        <DialogHeader>
          <DialogTitle>Edit Invoice — {row.invoiceNumber}</DialogTitle>
          <DialogDescription>{row.memberName}</DialogDescription>
        </DialogHeader>
        <InvoiceFormFields form={form} idPrefix="kedit" />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button
            disabled={!form.state.dueDate}
            onClick={() => {
              onSave({ planName: form.state.planName, planPrice: form.state.planPrice, subscriptionType: form.state.subscriptionType, amount: form.amountValue, dueDate: form.state.dueDate })
              protoToast(`Invoice ${row.invoiceNumber} diperbarui`)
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

/**
 * Creates a conversion invoice for a trial member. `mode="paid"` records a conversion that already
 * happened ("Catat Konversi"); `mode="pending"` issues an unpaid invoice ("Buat Invoice").
 * With `fixedMember` (from the Siap Konversi tab) the member is already chosen.
 */
export function CreateKonversiDialog({
  mode,
  month,
  year,
  fixedMember,
  open,
  onOpenChange,
  onCreate,
}: {
  mode: "paid" | "pending"
  month: number
  year: number
  fixedMember?: Person
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (invoice: KonversiInvoice) => void
}) {
  const [query, setQuery] = useState("")
  const [picked, setPicked] = useState<Person | null>(null)
  const member = fixedMember ?? picked
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return []
    return trialMembers.filter((m) => m.name.toLowerCase().includes(q) || m.email.includes(q)).slice(0, 5)
  }, [query])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={dialogClass}>
        <DialogHeader>
          <DialogTitle>{mode === "paid" ? "Catat Konversi" : "Buat Invoice"} — {formatPeriodLabel(month, year)}</DialogTitle>
          <DialogDescription>
            {mode === "paid" ? "Catat konversi yang sudah dibayar; invoice langsung berstatus Lunas." : "Invoice konversi baru untuk member trial."}
          </DialogDescription>
        </DialogHeader>
        {member ? (
          <CreateFields
            key={member.email}
            member={member}
            mode={mode}
            month={month}
            year={year}
            onBack={fixedMember ? undefined : () => setPicked(null)}
            onCancel={() => onOpenChange(false)}
            onSubmit={(invoice) => {
              onCreate(invoice)
              protoToast(mode === "paid" ? `Konversi ${member.name} dicatat` : `Invoice untuk ${member.name} dibuat`)
              onOpenChange(false)
              setPicked(null)
              setQuery("")
            }}
          />
        ) : (
          <div className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="kc-member">Cari member trial</Label>
              <Input id="kc-member" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nama atau email..." autoComplete="off" />
            </div>
            {query.trim().length >= 2 && matches.length === 0 && <Hint>Tidak ada member yang cocok.</Hint>}
            <ul className="grid gap-1">
              {matches.map((m) => (
                <li key={m.email}>
                  <button type="button" onClick={() => setPicked(m)} className="flex w-full flex-col rounded-lg border px-3 py-2 text-left transition-colors hover:bg-accent">
                    <span className="text-sm font-medium">{m.name}</span>
                    <span className="text-xs text-muted-foreground">{m.email} · Paket acuan {m.planName}</span>
                  </button>
                </li>
              ))}
            </ul>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function CreateFields({
  member,
  mode,
  month,
  year,
  onBack,
  onCancel,
  onSubmit,
}: {
  member: Person
  mode: "paid" | "pending"
  month: number
  year: number
  onBack?: () => void
  onCancel: () => void
  onSubmit: (invoice: KonversiInvoice) => void
}) {
  const form = useInvoiceForm({ planName: member.planName, subscriptionType: "bulanan", dueDate: addDays(TODAY, 7) })
  const [paidAt, setPaidAt] = useState(TODAY)
  const [proof, setProof] = useState("")
  const [error, setError] = useState("")
  const { state } = form

  function submit() {
    if (mode === "pending" && !state.dueDate) return setError("Jatuh tempo wajib diisi")
    if (mode === "paid" && !paidAt) return setError("Tanggal bayar wajib diisi")
    const seq = 0 // placeholder; the view assigns the next free number with `withNextNumbers`
    const months = state.subscriptionType === "tahunan" ? 12 : 1
    const paid = mode === "paid"
    onSubmit({
      id: `knv-baru-${member.email}-${Date.now()}`,
      invoiceNumber: invoiceNumber("KNV", month, year, seq),
      memberName: member.name,
      memberEmail: member.email,
      memberPhone: null,
      planName: state.planName,
      planPrice: planByName(state.planName).price,
      subscriptionType: state.subscriptionType,
      amount: form.amountValue,
      periodMonth: month,
      periodYear: year,
      dueDate: state.dueDate || addDays(paidAt, 7),
      status: paid ? "paid" : "pending",
      receiptNumber: paid ? receiptNumber("KPAY", month, year, seq) : null,
      paidAt: paid ? paidAt : null,
      conversionDate: paid ? paidAt : null,
      expiredAt: paid ? addDays(paidAt, months * 30) : null,
      paymentProof: paid ? proof || null : null,
      createdAt: TODAY,
      archivedAt: null,
    })
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{member.name}</p>
          <p className="truncate text-xs text-muted-foreground">{member.email}</p>
        </div>
        {onBack && <Button variant="ghost" size="sm" onClick={onBack}>Ganti</Button>}
      </div>
      <InvoiceFormFields form={form} idPrefix="kcreate" />
      {mode === "paid" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="kc-paid">Tanggal bayar</Label>
            <Input id="kc-paid" type="date" max={TODAY} value={paidAt} onChange={(e) => setPaidAt(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="kc-proof">Bukti pembayaran</Label>
            <Input id="kc-proof" type="file" accept="image/*,application/pdf" onChange={(e) => setProof(e.target.files?.[0]?.name ?? "")} />
          </div>
        </div>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Batal</Button>
        <Button onClick={submit}>{mode === "paid" ? "Catat" : "Buat Invoice"}</Button>
      </DialogFooter>
    </div>
  )
}

/** Gives a new invoice (and receipt) the next free number of its period, so numbers never repeat. */
export function withNextNumbers(invoice: KonversiInvoice, list: KonversiInvoice[]): KonversiInvoice {
  const tail = (value: string | null) => Number(value?.split("-").pop() ?? 0) || 0
  const same = list.filter((i) => i.periodMonth === invoice.periodMonth && i.periodYear === invoice.periodYear)
  const nextInvoice = Math.max(0, ...same.map((i) => tail(i.invoiceNumber))) + 1
  const nextReceipt = Math.max(0, ...same.map((i) => tail(i.receiptNumber))) + 1
  return {
    ...invoice,
    invoiceNumber: invoiceNumber("KNV", invoice.periodMonth, invoice.periodYear, nextInvoice),
    receiptNumber: invoice.receiptNumber ? receiptNumber("KPAY", invoice.periodMonth, invoice.periodYear, nextReceipt) : null,
  }
}
