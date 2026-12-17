"use client"

import { useState } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { formatRupiah } from "@/lib/format"
import {
  SUBSCRIPTION_LABEL,
  defaultAmount,
  normalPrice,
  planByName,
  plans,
  type PlanName,
  type SubscriptionType,
} from "@/lib/mock/billing"

export type InvoiceFormState = {
  planName: PlanName
  subscriptionType: SubscriptionType
  /** Monthly plan price in Rupiah. */
  planPrice: number
  amount: string
  discount: string
  dueDate: string
  notes: string
}

const planItems = plans.map((p) => ({ value: p.name, label: `${p.name} — ${formatRupiah(p.price)}/bulan` }))
const typeItems = (Object.keys(SUBSCRIPTION_LABEL) as SubscriptionType[]).map((value) => ({ value, label: SUBSCRIPTION_LABEL[value] }))

const num = (value: string) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

/**
 * Form state of the invoice dialogs. The rule is the source's: Potongan = harga normal − jumlah,
 * harga normal = harga paket × 12 for Tahunan (× 1 for Bulanan). Typing the jumlah updates the
 * Potongan and the other way round; picking a plan or type resets both to the plan default.
 */
export function useInvoiceForm(initial: Partial<InvoiceFormState> & { planName: PlanName; subscriptionType: SubscriptionType }) {
  const [state, setState] = useState<InvoiceFormState>(() => {
    const planPrice = initial.planPrice ?? planByName(initial.planName).price
    const amount = initial.amount ?? String(defaultAmount(planPrice, initial.subscriptionType))
    const normal = normalPrice(planPrice, initial.subscriptionType) ?? 0
    return {
      planName: initial.planName,
      subscriptionType: initial.subscriptionType,
      planPrice,
      amount,
      discount: initial.discount ?? String(Math.max(normal - num(amount), 0)),
      dueDate: initial.dueDate ?? "",
      notes: initial.notes ?? "",
    }
  })

  const normal = normalPrice(state.planPrice, state.subscriptionType) ?? 0

  const reprice = (planName: PlanName, subscriptionType: SubscriptionType) => {
    const planPrice = planByName(planName).price
    const amount = defaultAmount(planPrice, subscriptionType)
    const full = normalPrice(planPrice, subscriptionType) ?? 0
    setState((s) => ({ ...s, planName, subscriptionType, planPrice, amount: String(amount), discount: String(Math.max(full - amount, 0)) }))
  }

  return {
    state,
    normal,
    setPlan: (planName: PlanName) => reprice(planName, state.subscriptionType),
    setType: (type: SubscriptionType) => reprice(state.planName, type),
    setAmount: (amount: string) => setState((s) => ({ ...s, amount, discount: String(Math.max(normal - num(amount), 0)) })),
    setDiscount: (discount: string) => {
      const clamped = Math.min(Math.max(num(discount), 0), normal)
      setState((s) => ({ ...s, discount, amount: String(normal - clamped) }))
    },
    setDueDate: (dueDate: string) => setState((s) => ({ ...s, dueDate })),
    setNotes: (notes: string) => setState((s) => ({ ...s, notes })),
    amountValue: num(state.amount),
  }
}

export type InvoiceForm = ReturnType<typeof useInvoiceForm>

/** Fields shared by "Buat Invoice" and "Edit Invoice" of Billing and Konversi Trial. */
export function InvoiceFormFields({ form, idPrefix, withDueDate = true }: { form: InvoiceForm; idPrefix: string; withDueDate?: boolean }) {
  const { state } = form
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label>Paket</Label>
          <Select items={planItems} value={state.planName} onValueChange={(v) => v && form.setPlan(v as PlanName)}>
            <SelectTrigger className="w-full" aria-label="Paket">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {planItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label>Tipe langganan</Label>
          <Select items={typeItems} value={state.subscriptionType} onValueChange={(v) => v && form.setType(v as SubscriptionType)}>
            <SelectTrigger className="w-full" aria-label="Tipe langganan">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {typeItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-lg border bg-muted/40 px-3 py-2 text-sm">
        <div className="flex justify-between gap-3">
          <span className="text-muted-foreground">
            Harga normal ({state.subscriptionType === "tahunan" ? `${formatRupiah(state.planPrice)} × 12` : "1 bulan"})
          </span>
          <span className="font-medium tabular-nums">{formatRupiah(form.normal)}</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor={`${idPrefix}-discount`}>Potongan (Rp)</Label>
          <Input id={`${idPrefix}-discount`} type="number" min={0} step={1000} inputMode="numeric" value={state.discount} onChange={(e) => form.setDiscount(e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`${idPrefix}-amount`}>Jumlah tagihan (Rp)</Label>
          <Input id={`${idPrefix}-amount`} type="number" min={0} step={1000} inputMode="numeric" value={state.amount} onChange={(e) => form.setAmount(e.target.value)} />
        </div>
      </div>

      {withDueDate && (
        <div className="grid gap-1.5">
          <Label htmlFor={`${idPrefix}-due`}>Jatuh tempo</Label>
          <Input id={`${idPrefix}-due`} type="date" value={state.dueDate} onChange={(e) => form.setDueDate(e.target.value)} />
        </div>
      )}

      <div className="grid gap-1.5">
        <Label htmlFor={`${idPrefix}-notes`}>Catatan (opsional)</Label>
        <Textarea id={`${idPrefix}-notes`} rows={2} value={state.notes} onChange={(e) => form.setNotes(e.target.value)} placeholder="Tulis catatan..." />
      </div>
    </div>
  )
}
