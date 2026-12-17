"use client"

import { useMemo, useState } from "react"
import {
  RiAddLine,
  RiArrowDownSLine,
  RiDeleteBinLine,
  RiDownloadLine,
  RiEyeLine,
  RiFileTextLine,
  RiPencilLine,
  RiPercentLine,
  RiReceiptLine,
  RiRefreshLine,
  RiWhatsappLine,
} from "@remixicon/react"
import { toast } from "sonner"

import { StatusBadge } from "@/components/layout/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate, formatRupiah } from "@/lib/format"
import {
  INVOICE_STATUS_LABEL,
  MOCK_PERIOD,
  SOURCE_LABEL,
  SUBSCRIPTION_LABEL,
  TODAY,
  diffDays,
  discountOf,
  formatPeriodLabel,
  getInvoices,
  invoiceNumber,
  isMemberActive,
  isNewMember,
  normalPrice,
  planRevenue,
  receiptNumber,
  shiftPeriod,
  summarizeInvoices,
  upcomingRenewals,
  type BillingMember,
  type Invoice,
  type InvoiceStatus,
} from "@/lib/mock/billing"
import { FilterSelect } from "../../_components/filter-select"
import { ConfirmDialog, DocumentDialog, ProofDialog } from "../../_components/invoice-dialogs"
import { EmptyCell, InvoiceStatusBadge, MemberCell, TableCard } from "../../_components/invoice-parts"
import { PeriodPicker } from "../../_components/period-picker"
import { protoToast } from "../../_components/prototype"
import { EmptyRows, RowsPerPageSelect, SearchInput, TablePagination, Toolbar, usePaging } from "../../_components/table-parts"
import { BillingSummaryCards } from "./billing-summary"
import { CreateInvoiceDialog, EditInvoiceDialog, PaymentProofDialog, PeriodConfigDialog } from "./invoice-list-dialogs"

type DialogState =
  | { kind: "edit" | "delete" | "pdf" | "proof" | "receipt" | "pay"; invoice: Invoice }
  | { kind: "create" | "generate" | "config" }
  | null

const statusItems = [
  { value: "all", label: "Semua Status" },
  { value: "paid", label: "Lunas" },
  { value: "pending", label: "Menunggu" },
  { value: "overdue", label: "Jatuh Tempo" },
]
const sourceItems = [
  { value: "all", label: "Semua Aplikasi" },
  { value: "legacyApp", label: SOURCE_LABEL.legacyApp },
  { value: "currentApp", label: SOURCE_LABEL.currentApp },
]

/**
 * Billing › Daftar: invoice summary, period control, filters, the invoice table with inline status
 * and amount editing, plus Revenue per Paket and Pengingat Renewal Terdekat.
 *
 * Prototype behaviour: every change (status, amount, edit, delete, generate) lives in this
 * component's state for the session; nothing is stored.
 */
export function InvoiceListView() {
  const [{ month, year }, setPeriod] = useState<{ month: number; year: number }>(MOCK_PERIOD)
  const [store, setStore] = useState<Record<string, Invoice[]>>({})
  const [dialog, setDialog] = useState<DialogState>(null)

  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [source, setSource] = useState("all")
  const [dueFrom, setDueFrom] = useState("")
  const [dueTo, setDueTo] = useState("")

  const key = `${year}-${month}`
  const invoices = useMemo(() => store[key] ?? getInvoices(month, year), [store, key, month, year])
  const prevPeriod = shiftPeriod(month, year, -1)
  const prevPaid = useMemo(
    () => summarizeInvoices(store[`${prevPeriod.year}-${prevPeriod.month}`] ?? getInvoices(prevPeriod.month, prevPeriod.year)).paidAmount,
    [store, prevPeriod.month, prevPeriod.year],
  )
  const summary = useMemo(() => summarizeInvoices(invoices), [invoices])
  const revenue = useMemo(() => planRevenue(invoices), [invoices])
  const renewals = useMemo(() => upcomingRenewals(), [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return invoices.filter((i) => {
      if (status !== "all" && i.status !== status) return false
      if (source !== "all" && i.memberSource !== source) return false
      if (dueFrom && i.dueDate < dueFrom) return false
      if (dueTo && i.dueDate > dueTo) return false
      if (q && !`${i.memberName} ${i.memberEmail} ${i.invoiceNumber}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [invoices, search, status, source, dueFrom, dueTo])
  const paging = usePaging(filtered)

  function update(fn: (rows: Invoice[]) => Invoice[]) {
    setStore((s) => ({ ...s, [key]: fn(s[key] ?? getInvoices(month, year)) }))
  }
  const patch = (id: string, changes: Partial<Invoice>) => update((rows) => rows.map((r) => (r.id === id ? { ...r, ...changes } : r)))

  function changePeriod(next: { month: number; year: number }) {
    setPeriod(next)
    paging.setPage(1)
    setDueFrom("")
    setDueTo("")
  }

  function setStatusOf(invoice: Invoice, next: InvoiceStatus) {
    if (next === invoice.status) return
    if (next === "paid") return setDialog({ kind: "pay", invoice })
    patch(invoice.id, { status: next, paidAt: null, receiptNumber: null, paymentProof: null })
    protoToast(`${invoice.invoiceNumber} ditandai ${INVOICE_STATUS_LABEL[next]}`)
  }

  function createInvoice(member: BillingMember, values: { planName: Invoice["planName"]; planPrice: number; subscriptionType: Invoice["subscriptionType"]; amount: number; dueDate: string; notes: string | null }) {
    update((rows) => {
      const seq = Math.max(0, ...rows.map((r) => Number(r.invoiceNumber.split("-").pop()))) + 1
      const created: Invoice = {
        id: `inv-new-${year}${month}-${seq}`,
        invoiceNumber: invoiceNumber("INV", month, year, seq),
        memberId: member.id,
        memberName: member.name,
        memberEmail: member.email,
        memberPhone: member.phone,
        memberSource: member.source,
        memberLastScan: member.lastScan,
        memberJoinedAt: member.joinedAt,
        memberExpiredAt: member.expiredAt,
        periodMonth: month,
        periodYear: year,
        status: values.dueDate < TODAY ? "overdue" : "pending",
        receiptNumber: null,
        paidAt: null,
        paymentProof: null,
        lastPaidAmount: null,
        avgDailyScans: member.avgDailyScans,
        forecastPlanName: member.planName,
        isForecastEstimate: isNewMember(member.joinedAt),
        ...values,
      }
      return [...rows, created].sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1))
    })
    paging.setPage(1)
  }

  const activeFilters = (status !== "all" ? 1 : 0) + (source !== "all" ? 1 : 0) + (dueFrom || dueTo ? 1 : 0)
  const unpaidCount = summary.pendingCount + summary.overdueCount

  return (
    <div className="flex flex-col gap-6">
      <BillingSummaryCards summary={summary} prevPaidAmount={prevPaid} />

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between">
          <PeriodPicker
            month={month}
            year={year}
            onPrev={() => changePeriod(shiftPeriod(month, year, -1))}
            onNext={() => changePeriod(shiftPeriod(month, year, 1))}
            onChange={(m, y) => changePeriod({ month: m, year: y })}
          />
          <div className="grid grid-cols-2 gap-2 md:flex md:items-center">
            <Button variant="outline" className="bg-card" onClick={() => setDialog({ kind: "config" })}>
              <RiPercentLine /> Diskon
            </Button>
            <Button
              variant="outline"
              className="bg-card"
              onClick={() => protoToast(`Export CSV ${formatPeriodLabel(month, year)} (${filtered.length} invoice) dibuat`)}
            >
              <RiDownloadLine /> Export CSV
            </Button>
            <Button variant="outline" className="bg-card" onClick={() => setDialog({ kind: "generate" })}>
              <RiRefreshLine /> Generate
            </Button>
            <Button onClick={() => setDialog({ kind: "create" })}>
              <RiAddLine /> Buat Invoice
            </Button>
          </div>
        </div>

        <Toolbar>
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v)
              paging.setPage(1)
            }}
            placeholder="Cari nama, email, no. invoice..."
          />
          <FilterSelect items={statusItems} value={status} onChange={(v) => (setStatus(v), paging.setPage(1))} label="Filter status" />
          <FilterSelect items={sourceItems} value={source} onChange={(v) => (setSource(v), paging.setPage(1))} label="Filter aplikasi" />
          <div className="flex items-center gap-1.5">
            <Input type="date" value={dueFrom} onChange={(e) => (setDueFrom(e.target.value), paging.setPage(1))} className="bg-card md:w-36" aria-label="Jatuh tempo dari" />
            <span className="text-muted-foreground">–</span>
            <Input type="date" value={dueTo} onChange={(e) => (setDueTo(e.target.value), paging.setPage(1))} className="bg-card md:w-36" aria-label="Jatuh tempo sampai" />
          </div>
          {activeFilters > 0 && (
            <Button
              variant="ghost"
              onClick={() => {
                setStatus("all")
                setSource("all")
                setDueFrom("")
                setDueTo("")
                paging.setPage(1)
              }}
            >
              Reset filter ({activeFilters})
            </Button>
          )}
          <div className="md:ml-auto">
            <RowsPerPageSelect value={paging.pageSize} onChange={paging.setPageSize} />
          </div>
        </Toolbar>
      </div>

      <TableCard>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10 text-center">No</TableHead>
              <TableHead>No. Invoice</TableHead>
              <TableHead>Member</TableHead>
              <TableHead>Paket Saat Ini</TableHead>
              <TableHead>Paket Seharusnya</TableHead>
              <TableHead>Tipe</TableHead>
              <TableHead className="text-right">Potongan</TableHead>
              <TableHead>Periode</TableHead>
              <TableHead className="text-right">Jumlah</TableHead>
              <TableHead className="text-right">Bayar Sebelumnya</TableHead>
              <TableHead>Jatuh Tempo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paging.pageRows.length === 0 && <EmptyRows colSpan={13}>Tidak ada invoice untuk filter ini.</EmptyRows>}
            {paging.pageRows.map((invoice, index) => (
              <InvoiceRow
                key={invoice.id}
                invoice={invoice}
                index={paging.offset + index + 1}
                onAmount={(amount) => {
                  patch(invoice.id, { amount })
                  protoToast(`Jumlah ${invoice.invoiceNumber} menjadi ${formatRupiah(amount)}`)
                }}
                onStatus={(next) => setStatusOf(invoice, next)}
                onAction={(kind) => setDialog({ kind, invoice })}
              />
            ))}
          </TableBody>
        </Table>
        <TablePagination paging={paging} unit="invoice" />
      </TableCard>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card className="order-2 lg:order-1">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Pengingat Renewal Terdekat</CardTitle>
          </CardHeader>
          <CardContent>
            {renewals.length === 0 ? (
              <p className="text-sm text-muted-foreground">Tidak ada invoice jatuh tempo dalam 3 hari ke depan.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {renewals.map((item) => {
                  const days = diffDays(TODAY, item.dueDate)
                  const label = days === 0 ? "Hari ini" : days === 1 ? "Besok" : `${days} hari lagi`
                  return (
                    <li key={item.id} className="flex items-center gap-3 text-sm">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                        {item.memberName
                          .split(" ")
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join("")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{item.memberName}</p>
                        <p className="truncate text-xs text-muted-foreground">{item.planName}</p>
                      </div>
                      <span className={`shrink-0 text-xs font-medium ${days <= 1 ? "text-destructive" : "text-muted-foreground"}`}>{label}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!item.memberPhone}
                        onClick={() => toast.message(`WhatsApp ke ${item.memberName}`, { description: `Halo ${item.memberName}, invoice ${item.invoiceNumber} jatuh tempo ${label.toLowerCase()}. (prototipe, tidak terkirim)` })}
                      >
                        <RiWhatsappLine /> Kirim WA
                      </Button>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="order-1 lg:order-2">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Revenue per Paket</CardTitle>
          </CardHeader>
          <CardContent>
            {revenue.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada pembayaran bulan ini.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {revenue.map((item) => {
                  const pct = summary.paidAmount > 0 ? (item.revenue / summary.paidAmount) * 100 : 0
                  return (
                    <li key={item.planName} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm md:flex-nowrap">
                      <span className="min-w-0 flex-1 truncate font-medium md:w-28 md:flex-none md:shrink-0">{item.planName}</span>
                      <div className="order-last h-2 basis-full overflow-hidden rounded-full bg-muted md:order-none md:flex-1 md:basis-auto">
                        <div className="h-full rounded-full bg-chart-1" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="shrink-0 text-right font-semibold tabular-nums md:w-32">{formatRupiah(item.revenue)}</span>
                      <span className="w-12 shrink-0 text-right text-muted-foreground tabular-nums">{pct.toFixed(1).replace(".", ",")}%</span>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {dialog?.kind === "create" && (
        <CreateInvoiceDialog month={month} year={year} open onOpenChange={(o) => !o && setDialog(null)} onCreate={createInvoice} />
      )}
      {dialog?.kind === "config" && (
        <PeriodConfigDialog month={month} year={year} unpaidCount={unpaidCount} open onOpenChange={(o) => !o && setDialog(null)} />
      )}
      {dialog?.kind === "generate" && (
        <ConfirmDialog
          open
          onOpenChange={(o) => !o && setDialog(null)}
          title="Generate Invoice"
          description={`Buat invoice renewal otomatis untuk periode ${formatPeriodLabel(month, year)}? Member yang sudah punya invoice periode ini dilewati.`}
          confirmLabel="Generate"
          onConfirm={() => protoToast(`Generate selesai: 0 dibuat, ${invoices.length} dilewati (sudah ada)`)}
        />
      )}
      {dialog?.kind === "edit" && (
        <EditInvoiceDialog invoice={dialog.invoice} open onOpenChange={(o) => !o && setDialog(null)} onSave={(changes) => patch(dialog.invoice.id, changes)} />
      )}
      {dialog?.kind === "delete" && (
        <ConfirmDialog
          open
          onOpenChange={(o) => !o && setDialog(null)}
          title="Hapus Invoice?"
          description={`Invoice ${dialog.invoice.invoiceNumber} milik ${dialog.invoice.memberName} akan dihapus dan tidak bisa dikembalikan.`}
          confirmLabel="Hapus"
          destructive
          onConfirm={() => {
            update((rows) => rows.filter((r) => r.id !== dialog.invoice.id))
            protoToast(`Invoice ${dialog.invoice.invoiceNumber} dihapus`)
          }}
        />
      )}
      {dialog?.kind === "pay" && (
        <PaymentProofDialog
          invoice={dialog.invoice}
          open
          onOpenChange={(o) => !o && setDialog(null)}
          onConfirm={(paidAt, proof) => {
            const seq = Math.max(0, ...invoices.map((r) => Number(r.receiptNumber?.split("-").pop() ?? 0))) + 1
            patch(dialog.invoice.id, {
              status: "paid",
              paidAt,
              paymentProof: proof ?? null,
              receiptNumber: receiptNumber("PAY", month, year, seq),
            })
            protoToast(`${dialog.invoice.invoiceNumber} ditandai Lunas`)
          }}
        />
      )}
      {dialog?.kind === "proof" && (
        <ProofDialog
          open
          onOpenChange={(o) => !o && setDialog(null)}
          number={dialog.invoice.invoiceNumber}
          fileName={dialog.invoice.paymentProof}
          amount={dialog.invoice.amount}
          paidAt={dialog.invoice.paidAt}
        />
      )}
      {(dialog?.kind === "pdf" || dialog?.kind === "receipt") && (
        <DocumentDialog
          kind={dialog.kind === "pdf" ? "invoice" : "receipt"}
          open
          onOpenChange={(o) => !o && setDialog(null)}
          data={{
            number: dialog.invoice.invoiceNumber,
            receiptNumber: dialog.invoice.receiptNumber,
            memberName: dialog.invoice.memberName,
            memberEmail: dialog.invoice.memberEmail,
            planName: dialog.invoice.planName,
            planPrice: dialog.invoice.planPrice,
            subscriptionType: dialog.invoice.subscriptionType,
            amount: dialog.invoice.amount,
            periodMonth: dialog.invoice.periodMonth,
            periodYear: dialog.invoice.periodYear,
            dueDate: dialog.invoice.dueDate,
            paidAt: dialog.invoice.paidAt,
          }}
        />
      )}
    </div>
  )
}

type ActionKind = "edit" | "delete" | "pdf" | "proof" | "receipt"

function InvoiceRow({
  invoice,
  index,
  onAmount,
  onStatus,
  onAction,
}: {
  invoice: Invoice
  index: number
  onAmount: (amount: number) => void
  onStatus: (status: InvoiceStatus) => void
  onAction: (kind: ActionKind) => void
}) {
  const discount = discountOf(invoice)
  const forecastDiffers = invoice.forecastPlanName !== invoice.planName
  const active = isMemberActive(invoice.memberLastScan)

  return (
    <TableRow>
      <TableCell className="text-center text-muted-foreground">{index}</TableCell>
      <TableCell className="font-mono text-xs whitespace-nowrap">{invoice.invoiceNumber}</TableCell>
      <TableCell>
        <MemberCell name={invoice.memberName} email={invoice.memberEmail}>
          {active ? <StatusBadge tone="success">Aktif</StatusBadge> : <StatusBadge tone="neutral">Tidak aktif</StatusBadge>}
          {isNewMember(invoice.memberJoinedAt) && <Badge variant="secondary">Baru</Badge>}
        </MemberCell>
      </TableCell>
      <TableCell>{invoice.planName}</TableCell>
      <TableCell>
        <div className="flex flex-col gap-0.5">
          {forecastDiffers ? <Badge variant="outline" className="w-fit">{invoice.forecastPlanName}</Badge> : <span>{invoice.forecastPlanName}</span>}
          {invoice.isForecastEstimate && <span className="text-xs text-muted-foreground">(estimasi)</span>}
        </div>
      </TableCell>
      <TableCell>
        <Badge variant={invoice.subscriptionType === "tahunan" ? "default" : "secondary"}>{SUBSCRIPTION_LABEL[invoice.subscriptionType]}</Badge>
      </TableCell>
      <TableCell className="text-right whitespace-nowrap">{discount > 0 ? <span className="text-destructive">− {formatRupiah(discount)}</span> : EmptyCell}</TableCell>
      <TableCell className="whitespace-nowrap">
        {formatPeriodLabel(invoice.periodMonth, invoice.periodYear).slice(0, 3)} {invoice.periodYear}
      </TableCell>
      <TableCell className="text-right">
        <AmountCell invoice={invoice} onSave={onAmount} />
      </TableCell>
      <TableCell className="text-right whitespace-nowrap">{invoice.lastPaidAmount ? formatRupiah(invoice.lastPaidAmount) : EmptyCell}</TableCell>
      <TableCell className="whitespace-nowrap">{formatDate(invoice.dueDate)}</TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger className="cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50" aria-label={`Ubah status ${invoice.invoiceNumber}`}>
            <span className="inline-flex items-center gap-0.5">
              <InvoiceStatusBadge status={invoice.status} />
              <RiArrowDownSLine className="size-4 text-muted-foreground" />
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {(Object.keys(INVOICE_STATUS_LABEL) as InvoiceStatus[]).map((s) => (
              <DropdownMenuItem key={s} onClick={() => onStatus(s)}>
                {INVOICE_STATUS_LABEL[s]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-center gap-1">
          {invoice.status === "paid" ? (
            <>
              <IconAction label="Lihat bukti pembayaran" onClick={() => onAction("proof")}>
                <RiEyeLine />
              </IconAction>
              <IconAction label="Kwitansi pembayaran" disabled={!invoice.receiptNumber} onClick={() => onAction("receipt")}>
                <RiReceiptLine />
              </IconAction>
            </>
          ) : (
            <>
              <IconAction label="Edit invoice" onClick={() => onAction("edit")}>
                <RiPencilLine />
              </IconAction>
              {invoice.status === "pending" ? (
                <IconAction label="Cetak invoice (PDF)" onClick={() => onAction("pdf")}>
                  <RiFileTextLine />
                </IconAction>
              ) : (
                <IconAction
                  label={invoice.memberPhone ? "Tagih lewat WhatsApp" : "Nomor WhatsApp tidak tersedia"}
                  disabled={!invoice.memberPhone}
                  onClick={() =>
                    toast.message(`WhatsApp ke ${invoice.memberName}`, {
                      description: `Halo ${invoice.memberName}, tagihan Sentra Admin Anda untuk periode ${formatPeriodLabel(invoice.periodMonth, invoice.periodYear)} senilai ${formatRupiah(invoice.amount)} telah jatuh tempo. (prototipe, tidak terkirim)`,
                    })
                  }
                >
                  <RiWhatsappLine />
                </IconAction>
              )}
              <IconAction label="Hapus invoice" destructive onClick={() => onAction("delete")}>
                <RiDeleteBinLine />
              </IconAction>
            </>
          )}
        </div>
      </TableCell>
    </TableRow>
  )
}

function IconAction({
  label,
  onClick,
  disabled,
  destructive,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  destructive?: boolean
  children: React.ReactNode
}) {
  return (
    <Button
      variant="outline"
      size="icon"
      className={destructive ? "bg-card text-destructive hover:text-destructive" : "bg-card"}
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  )
}

/** Amount of an unpaid invoice: click to edit in place (Enter saves, Esc cancels). Paid ones are fixed. */
function AmountCell({ invoice, onSave }: { invoice: Invoice; onSave: (amount: number) => void }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState("")
  const paid = invoice.status === "paid"
  const normal = normalPrice(invoice.planPrice, invoice.subscriptionType)

  function commit() {
    const parsed = Number(value)
    if (Number.isFinite(parsed) && parsed >= 0 && parsed !== invoice.amount) onSave(parsed)
    setEditing(false)
  }

  if (editing) {
    return (
      <Input
        autoFocus
        type="number"
        min={0}
        step={1000}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit()
          if (e.key === "Escape") setEditing(false)
        }}
        className="h-7 w-32 text-right"
        aria-label="Jumlah invoice"
      />
    )
  }
  const detail = normal === null ? "" : ` · harga normal ${formatRupiah(normal)}`
  return (
    <button
      type="button"
      disabled={paid}
      title={paid ? "Invoice lunas tidak dapat diubah" : `Klik untuk mengubah jumlah${detail}`}
      onClick={() => {
        setValue(String(invoice.amount))
        setEditing(true)
      }}
      className={`inline-flex items-center gap-1 text-sm whitespace-nowrap tabular-nums ${paid ? "cursor-default" : "cursor-pointer underline decoration-dotted underline-offset-4 hover:text-foreground/70"}`}
    >
      {formatRupiah(invoice.amount)}
    </button>
  )
}
