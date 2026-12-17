"use client"

import { useMemo, useState } from "react"
import { RiCalendarCheckLine, RiCalendarEventLine, RiCalendarLine, RiPencilLine } from "@remixicon/react"

import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatRupiah } from "@/lib/format"
import {
  INVOICE_STATUS_LABEL,
  MOCK_PERIOD,
  TODAY,
  dayString,
  daysInMonth,
  diffDays,
  getInvoices,
  shiftPeriod,
  summarizeInvoices,
  type Invoice,
  type InvoiceStatus,
} from "@/lib/mock/billing"
import { formatDate } from "@/lib/format"
import { InvoiceStatusBadge } from "../../_components/invoice-parts"
import { PeriodPicker } from "../../_components/period-picker"
import { ConfirmDialog } from "../../_components/invoice-dialogs"
import { protoToast } from "../../_components/prototype"
import { BillingSummaryCards } from "./billing-summary"
import { EditInvoiceDialog } from "./invoice-list-dialogs"

type Mode = "due" | "expired"

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]
const tone: Record<InvoiceStatus, StatusTone> = { paid: "success", pending: "warning", overdue: "danger" }
const MAX_CHIPS = 3

/** The day an invoice sits on: its due day, or its member's expiry day in "expired" mode. */
const dayOf = (invoice: Invoice, mode: Mode) => (mode === "due" ? invoice.dueDate : invoice.memberExpiredAt)

/** Expiry vs due date, e.g. "Expired 2 hari setelah jatuh tempo". */
function dueExpiryGap(invoice: Invoice): string | null {
  if (!invoice.memberExpiredAt) return null
  const gap = diffDays(invoice.dueDate, invoice.memberExpiredAt)
  if (gap === 0) return "Expired sama dengan jatuh tempo"
  return gap > 0 ? `Expired ${gap} hari setelah jatuh tempo` : `Expired ${-gap} hari sebelum jatuh tempo`
}

type Drop = { invoice: Invoice; day: string }

/**
 * Billing › Kalender: a month grid of the period's invoices on their due date, or on their member's
 * expiry day. Unpaid invoices (and every member expiry) can be dragged to another day; clicking a
 * day lists its invoices. The grid is a plain CSS grid (no calendar library).
 *
 * Prototype behaviour: moves are kept in component state only.
 */
export function CalendarView() {
  const [{ month, year }, setPeriod] = useState<{ month: number; year: number }>(MOCK_PERIOD)
  const [store, setStore] = useState<Record<string, Invoice[]>>({})
  const [mode, setMode] = useState<Mode>("due")
  const [selected, setSelected] = useState<string | null>(null)
  const [editing, setEditing] = useState<Invoice | null>(null)
  const [drop, setDrop] = useState<Drop | null>(null)
  const [syncAsk, setSyncAsk] = useState<Drop | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overDay, setOverDay] = useState<string | null>(null)

  const key = `${year}-${month}`
  const invoices = useMemo(() => store[key] ?? getInvoices(month, year), [store, key, month, year])
  const prev = shiftPeriod(month, year, -1)
  const prevPaid = useMemo(() => summarizeInvoices(store[`${prev.year}-${prev.month}`] ?? getInvoices(prev.month, prev.year)).paidAmount, [store, prev.month, prev.year])
  const summary = useMemo(() => summarizeInvoices(invoices), [invoices])

  const byDay = useMemo(() => {
    const map = new Map<string, Invoice[]>()
    for (const inv of invoices) {
      const day = dayOf(inv, mode)
      if (day) map.set(day, [...(map.get(day) ?? []), inv])
    }
    return map
  }, [invoices, mode])
  const unplaced = mode === "expired" ? invoices.filter((i) => !i.memberExpiredAt).length : 0

  // Leading blanks so the 1st lands on the right weekday (week starts Monday).
  const lead = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7
  const total = daysInMonth(month, year)
  const cells = [...Array.from({ length: lead }, () => null), ...Array.from({ length: total }, (_, i) => dayString(year, month, i + 1))]
  while (cells.length % 7 !== 0) cells.push(null)

  function changePeriod(next: { month: number; year: number }) {
    setPeriod(next)
    setSelected(null)
  }

  function patch(id: string, changes: Partial<Invoice>) {
    setStore((s) => ({ ...s, [key]: (s[key] ?? getInvoices(month, year)).map((r) => (r.id === id ? { ...r, ...changes } : r)) }))
  }

  function movable(inv: Invoice) {
    return mode === "expired" ? true : inv.status !== "paid"
  }

  function requestDrop(day: string) {
    const invoice = invoices.find((i) => i.id === dragId)
    setDragId(null)
    setOverDay(null)
    if (!invoice || dayOf(invoice, mode) === day) return
    if (day < TODAY) return setDrop({ invoice, day })
    finishDrop({ invoice, day })
  }

  function finishDrop({ invoice, day }: Drop) {
    if (mode === "expired") {
      patch(invoice.id, { memberExpiredAt: day })
      protoToast(`Expired ${invoice.memberName} dipindah ke ${formatDate(day)}`)
      setSelected(day)
      return
    }
    // An unpaid invoice of this month may also move the member's expiry (asked once per drop).
    if (invoice.status !== "paid" && invoice.memberExpiredAt) return setSyncAsk({ invoice, day })
    patch(invoice.id, { dueDate: day })
    protoToast(`Jatuh tempo ${invoice.invoiceNumber} dipindah ke ${formatDate(day)}`)
    setSelected(day)
  }

  const selectedInvoices = selected ? (byDay.get(selected) ?? []) : []
  const text =
    mode === "due"
      ? { heading: "Penagihan", placeholder: "Klik tanggal atau invoice untuk melihat detail penagihan", empty: "Tidak ada invoice pada tanggal ini" }
      : { heading: "Expired member", placeholder: "Klik tanggal atau invoice untuk melihat member yang expired", empty: "Tidak ada member yang expired pada tanggal ini" }

  return (
    <div className="flex flex-col gap-6">
      <BillingSummaryCards summary={summary} prevPaidAmount={prevPaid} />

      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <Tabs value={mode} onValueChange={(v) => (setMode(v as Mode), setSelected(null))}>
          <TabsList>
            <TabsTrigger value="due">
              <RiCalendarEventLine /> Jatuh tempo
            </TabsTrigger>
            <TabsTrigger value="expired">
              <RiCalendarCheckLine /> Expired member
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <PeriodPicker
          month={month}
          year={year}
          onPrev={() => changePeriod(shiftPeriod(month, year, -1))}
          onNext={() => changePeriod(shiftPeriod(month, year, 1))}
          onChange={(m, y) => changePeriod({ month: m, year: y })}
        />
      </div>

      <div className="flex flex-col-reverse items-start gap-6 lg:flex-row">
        <Card className="w-full min-w-0 flex-1">
          <CardContent>
            <div className="grid grid-cols-7 border-b pb-1 text-center text-xs font-medium text-muted-foreground">
              {WEEKDAYS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 border-l">
              {cells.map((day, i) => {
                if (!day) return <div key={`b${i}`} className="min-h-14 border-r border-b bg-muted/30 md:min-h-24" />
                const events = byDay.get(day) ?? []
                const isToday = day === TODAY
                const isSelected = day === selected
                return (
                  <div
                    key={day}
                    role="button"
                    tabIndex={0}
                    aria-label={`${formatDate(day)}, ${events.length} invoice`}
                    onClick={() => setSelected(day)}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelected(day)}
                    onDragOver={(e) => {
                      if (dragId) {
                        e.preventDefault()
                        setOverDay(day)
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault()
                      requestDrop(day)
                    }}
                    className={`flex min-h-14 cursor-pointer flex-col gap-1 border-r border-b p-1 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 md:min-h-24 md:p-1.5 ${isSelected ? "bg-accent" : "hover:bg-accent/50"} ${overDay === day ? "ring-2 ring-primary ring-inset" : ""}`}
                  >
                    <span className={`flex size-6 items-center justify-center rounded-full text-xs ${isToday ? "bg-primary font-semibold text-primary-foreground" : "text-muted-foreground"}`}>
                      {Number(day.slice(8))}
                    </span>
                    {events.length > 0 && (
                      <span className="mx-auto rounded-full bg-muted px-1.5 text-[10px] font-semibold md:hidden">{events.length}</span>
                    )}
                    <div className="hidden min-w-0 flex-col gap-0.5 md:flex">
                      {events.slice(0, MAX_CHIPS).map((inv) => (
                        <span
                          key={inv.id}
                          draggable={movable(inv)}
                          onDragStart={() => setDragId(inv.id)}
                          onDragEnd={() => (setDragId(null), setOverDay(null))}
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelected(day)
                          }}
                          className={`min-w-0 ${movable(inv) ? "cursor-grab" : ""}`}
                        >
                          <StatusBadge tone={tone[inv.status]} className="h-5 w-full justify-start overflow-hidden px-1.5 text-[11px]">
                            <span className="truncate">{inv.memberName}</span>
                          </StatusBadge>
                        </span>
                      ))}
                      {events.length > MAX_CHIPS && <span className="px-1 text-[11px] text-muted-foreground">+{events.length - MAX_CHIPS} lainnya</span>}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4">
              {(Object.keys(INVOICE_STATUS_LABEL) as InvoiceStatus[]).map((s) => (
                <InvoiceStatusBadge key={s} status={s} />
              ))}
              <span className="text-xs text-muted-foreground">Seret invoice ke tanggal lain untuk memindahkan.</span>
            </div>
            {unplaced > 0 && <p className="mt-3 text-xs text-muted-foreground">{unplaced} invoice tidak ditampilkan karena membernya tidak punya tanggal expired.</p>}
          </CardContent>
        </Card>

        <div className="w-full shrink-0 lg:w-72">
          {!selected ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border bg-card p-6 text-center">
              <RiCalendarLine className="size-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">{text.placeholder}</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border bg-card">
              <div className="border-b bg-muted/30 px-4 py-3">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{text.heading}</p>
                <p className="mt-0.5 text-sm font-semibold">
                  {new Date(`${selected}T00:00:00Z`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
                </p>
              </div>
              {selectedInvoices.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-muted-foreground">{text.empty}</p>
              ) : (
                <ul className="divide-y">
                  {selectedInvoices.map((inv) => (
                    <li key={inv.id} className="flex flex-col gap-1 px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate text-sm font-medium">{inv.memberName}</span>
                        <InvoiceStatusBadge status={inv.status} />
                      </div>
                      <p className="text-xs text-muted-foreground">{inv.invoiceNumber}</p>
                      {mode === "expired" && dueExpiryGap(inv) && <p className="text-xs">{dueExpiryGap(inv)}</p>}
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold tabular-nums">{formatRupiah(inv.amount)}</p>
                        {inv.status !== "paid" && (
                          <Button variant="outline" size="icon-sm" aria-label={`Edit invoice ${inv.invoiceNumber}`} title="Edit invoice" onClick={() => setEditing(inv)}>
                            <RiPencilLine />
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {editing && (
        <EditInvoiceDialog
          invoice={editing}
          open
          onOpenChange={(o) => !o && setEditing(null)}
          onSave={(changes) => {
            patch(editing.id, changes)
            setSelected(changes.dueDate && mode === "due" ? changes.dueDate : selected)
          }}
        />
      )}

      {drop && (
        <ConfirmDialog
          open
          onOpenChange={(o) => !o && setDrop(null)}
          title={mode === "due" ? "Pindahkan jatuh tempo ke tanggal lampau?" : "Pindahkan expired ke tanggal lampau?"}
          description={mode === "due" ? "Invoice akan langsung dianggap lewat jatuh tempo." : "Member akan langsung kehilangan akses karena langganannya dianggap sudah berakhir."}
          confirmLabel="Pindahkan"
          destructive
          onConfirm={() => finishDrop(drop)}
        />
      )}

      {syncAsk && (
        <Dialog open onOpenChange={(o) => !o && setSyncAsk(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Samakan expired member?</DialogTitle>
              <DialogDescription>
                Jatuh tempo invoice belum lunas diubah ke {formatDate(syncAsk.day)}. Expired {syncAsk.invoice.memberName} (sekarang {syncAsk.invoice.memberExpiredAt ? formatDate(syncAsk.invoice.memberExpiredAt) : "-"}) bisa ikut memakai tanggal yang sama.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSyncAsk(null)}>
                Batal
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  patch(syncAsk.invoice.id, { dueDate: syncAsk.day })
                  protoToast(`Jatuh tempo ${syncAsk.invoice.invoiceNumber} dipindah ke ${formatDate(syncAsk.day)}`)
                  setSelected(syncAsk.day)
                  setSyncAsk(null)
                }}
              >
                Jatuh tempo saja
              </Button>
              <Button
                onClick={() => {
                  patch(syncAsk.invoice.id, { dueDate: syncAsk.day, memberExpiredAt: syncAsk.day })
                  protoToast(`Jatuh tempo dan expired ${syncAsk.invoice.memberName} dipindah ke ${formatDate(syncAsk.day)}`)
                  setSelected(syncAsk.day)
                  setSyncAsk(null)
                }}
              >
                Samakan expired
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

