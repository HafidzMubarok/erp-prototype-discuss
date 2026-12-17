"use client"

import { useMemo, useState } from "react"
import { RiArchiveStackLine, RiDeleteBinLine } from "@remixicon/react"

import { MOCK_MONTH, MOCK_YEAR } from "@/lib/mock/clock"
import { getKonversiInvoices, type KonversiInvoice } from "@/lib/mock/konversi-trial"
import { ConfirmDialog } from "../../_components/invoice-dialogs"
import { protoToast } from "../../_components/prototype"
import { KonversiSummary } from "./konversi-summary"
import { KonversiTable, type RowAction } from "./konversi-table"

type Dialog = { kind: "restore" | "delete"; row: KonversiInvoice }

/**
 * Arsip: paid invoices taken out of the reporting. They can come back, or be deleted for good;
 * this is the only place a paid invoice can be deleted.
 */
export function ArchiveView() {
  // Prototype behaviour: edits live in this component's state and are lost on reload.
  const [invoices, setInvoices] = useState(getKonversiInvoices)
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const rows = useMemo(() => invoices.filter((i) => i.archivedAt).sort((a, b) => ((a.archivedAt ?? "") < (b.archivedAt ?? "") ? 1 : -1)), [invoices])
  const actions: RowAction[] = [
    { label: "Kembalikan ke Sudah Bayar", icon: <RiArchiveStackLine />, onClick: (row) => setDialog({ kind: "restore", row }) },
    { label: "Hapus permanen", icon: <RiDeleteBinLine />, destructive: true, onClick: (row) => setDialog({ kind: "delete", row }) },
  ]

  return (
    <div className="flex flex-col gap-5">
      <KonversiSummary month={MOCK_MONTH} year={MOCK_YEAR} invoices={invoices} />
      <KonversiTable rows={rows} showPeriod dateColumn="archived" actions={actions} />
      {dialog?.kind === "restore" && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setDialog(null)}
          title="Kembalikan dari arsip?"
          description={`${dialog.row.invoiceNumber} (${dialog.row.memberName}) masuk lagi ke tab Sudah Bayar dan ke angka laporan.`}
          confirmLabel="Kembalikan"
          onConfirm={() => {
            setInvoices((list) => list.map((i) => (i.id === dialog.row.id ? { ...i, archivedAt: null } : i)))
            protoToast("Invoice dikembalikan dari arsip")
          }}
        />
      )}
      {dialog?.kind === "delete" && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setDialog(null)}
          title="Hapus permanen?"
          description={`${dialog.row.invoiceNumber} (${dialog.row.memberName}) sudah dibayar. Menghapusnya tidak bisa dibatalkan.`}
          confirmLabel="Hapus permanen"
          destructive
          onConfirm={() => {
            setInvoices((list) => list.filter((i) => i.id !== dialog.row.id))
            protoToast("Invoice dihapus permanen")
          }}
        />
      )}
    </div>
  )
}
