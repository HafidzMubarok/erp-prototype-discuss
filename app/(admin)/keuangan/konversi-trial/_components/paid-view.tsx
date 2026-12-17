"use client"

import { useMemo, useState } from "react"
import { RiAddLine, RiArchiveLine, RiEyeLine, RiReceiptLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { MOCK_MONTH, MOCK_YEAR } from "@/lib/mock/clock"
import { formatPeriodLabel, shiftPeriod } from "@/lib/mock/billing"
import { getKonversiInvoices, type KonversiInvoice } from "@/lib/mock/konversi-trial"
import { ConfirmDialog, DocumentDialog, ProofDialog } from "../../_components/invoice-dialogs"
import { PeriodPicker } from "../../_components/period-picker"
import { protoToast } from "../../_components/prototype"
import { CreateKonversiDialog, withNextNumbers } from "./konversi-dialogs"
import { KonversiSummary } from "./konversi-summary"
import { KonversiTable, type RowAction } from "./konversi-table"
import { toDocument } from "./document"

type Dialog = { kind: "proof" | "receipt" | "archive"; row: KonversiInvoice }

/** Sudah Bayar: conversions already paid, one period at a time. Archiving is the only way a row leaves. */
export function PaidView() {
  // Prototype behaviour: edits live in this component's state and are lost on reload.
  const [invoices, setInvoices] = useState(getKonversiInvoices)
  const [period, setPeriod] = useState({ month: MOCK_MONTH, year: MOCK_YEAR })
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [recording, setRecording] = useState(false)

  const rows = useMemo(
    () => invoices.filter((i) => i.status === "paid" && !i.archivedAt && i.periodMonth === period.month && i.periodYear === period.year),
    [invoices, period],
  )
  const actions: RowAction[] = [
    { label: "Bukti pembayaran", icon: <RiEyeLine />, onClick: (row) => setDialog({ kind: "proof", row }) },
    { label: "Kwitansi pembayaran", icon: <RiReceiptLine />, disabled: (row) => !row.receiptNumber, onClick: (row) => setDialog({ kind: "receipt", row }) },
    { label: "Arsipkan", icon: <RiArchiveLine />, onClick: (row) => setDialog({ kind: "archive", row }) },
  ]
  const close = (open: boolean) => !open && setDialog(null)

  return (
    <div className="flex flex-col gap-5">
      <KonversiSummary month={period.month} year={period.year} invoices={invoices} />
      <KonversiTable
        rows={rows}
        showPeriod={false}
        dateColumn="conversion"
        actions={actions}
        periodPicker={
          <PeriodPicker
            month={period.month}
            year={period.year}
            onPrev={() => setPeriod(shiftPeriod(period.month, period.year, -1))}
            onNext={() => setPeriod(shiftPeriod(period.month, period.year, 1))}
            onChange={(month, year) => setPeriod({ month, year })}
          />
        }
        toolbar={
          <Button className="text-nowrap" onClick={() => setRecording(true)}>
            <RiAddLine /> Catat Konversi
          </Button>
        }
      />
      <CreateKonversiDialog
        key={`${period.month}-${period.year}`}
        mode="paid"
        month={period.month}
        year={period.year}
        open={recording}
        onOpenChange={setRecording}
        onCreate={(invoice) => setInvoices((list) => [withNextNumbers(invoice, list), ...list])}
      />
      {dialog?.kind === "proof" && (
        <ProofDialog open onOpenChange={close} number={dialog.row.invoiceNumber} fileName={dialog.row.paymentProof} amount={dialog.row.amount} paidAt={dialog.row.paidAt} />
      )}
      {dialog?.kind === "receipt" && <DocumentDialog kind="receipt" open onOpenChange={close} data={toDocument(dialog.row)} />}
      {dialog?.kind === "archive" && (
        <ConfirmDialog
          open
          onOpenChange={close}
          title="Arsipkan invoice ini?"
          description={`${dialog.row.invoiceNumber} (${dialog.row.memberName}) keluar dari angka laporan ${formatPeriodLabel(dialog.row.periodMonth, dialog.row.periodYear)}. Bisa dikembalikan dari tab Arsip.`}
          confirmLabel="Arsipkan"
          onConfirm={() => {
            const target = dialog.row
            setInvoices((list) => list.map((i) => (i.id === target.id ? { ...i, archivedAt: "2026-12-17" } : i)))
            protoToast("Invoice diarsipkan")
          }}
        />
      )}
    </div>
  )
}
