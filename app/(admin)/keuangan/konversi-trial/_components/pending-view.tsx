"use client"

import { useMemo, useState } from "react"
import { RiAddLine, RiCheckboxCircleLine, RiDeleteBinLine, RiFileTextLine, RiPencilLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { MOCK_MONTH, MOCK_YEAR } from "@/lib/mock/clock"
import { getKonversiInvoices, type KonversiInvoice } from "@/lib/mock/konversi-trial"
import { ConfirmDialog, DocumentDialog } from "../../_components/invoice-dialogs"
import { protoToast } from "../../_components/prototype"
import { CloseInvoiceDialog, CreateKonversiDialog, EditKonversiDialog, withNextNumbers } from "./konversi-dialogs"
import { KonversiSummary } from "./konversi-summary"
import { KonversiTable, type RowAction } from "./konversi-table"
import { toDocument } from "./document"

type Dialog = { kind: "close" | "print" | "edit" | "delete"; row: KonversiInvoice }

/**
 * Tertunda: unpaid conversion invoices of every period, so none can go unnoticed. Converting
 * (marking paid) happens only here.
 */
export function PendingView() {
  // Prototype behaviour: edits live in this component's state and are lost on reload.
  const [invoices, setInvoices] = useState(getKonversiInvoices)
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [creating, setCreating] = useState(false)

  const rows = useMemo(
    () => invoices.filter((i) => i.status === "pending").sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0)),
    [invoices],
  )
  const patch = (id: string, change: Partial<KonversiInvoice>) => setInvoices((list) => list.map((i) => (i.id === id ? { ...i, ...change } : i)))
  const actions: RowAction[] = [
    { label: "Konversi (tandai sudah bayar)", icon: <RiCheckboxCircleLine />, onClick: (row) => setDialog({ kind: "close", row }) },
    { label: "Cetak invoice", icon: <RiFileTextLine />, onClick: (row) => setDialog({ kind: "print", row }) },
    { label: "Edit invoice", icon: <RiPencilLine />, onClick: (row) => setDialog({ kind: "edit", row }) },
    { label: "Hapus invoice", icon: <RiDeleteBinLine />, destructive: true, onClick: (row) => setDialog({ kind: "delete", row }) },
  ]
  const close = (open: boolean) => !open && setDialog(null)

  return (
    <div className="flex flex-col gap-5">
      <KonversiSummary month={MOCK_MONTH} year={MOCK_YEAR} invoices={invoices} />
      <KonversiTable
        rows={rows}
        showPeriod
        dateColumn="created"
        actions={actions}
        toolbar={
          <Button className="text-nowrap" onClick={() => setCreating(true)}>
            <RiAddLine /> Buat Invoice
          </Button>
        }
      />
      <CreateKonversiDialog
        mode="pending"
        month={MOCK_MONTH}
        year={MOCK_YEAR}
        open={creating}
        onOpenChange={setCreating}
        onCreate={(invoice) => setInvoices((list) => [withNextNumbers(invoice, list), ...list])}
      />
      {dialog?.kind === "close" && <CloseInvoiceDialog row={dialog.row} open onOpenChange={close} onConfirm={(change) => patch(dialog.row.id, change)} />}
      {dialog?.kind === "print" && <DocumentDialog kind="invoice" open onOpenChange={close} data={toDocument(dialog.row)} />}
      {dialog?.kind === "edit" && <EditKonversiDialog row={dialog.row} open onOpenChange={close} onSave={(change) => patch(dialog.row.id, change)} />}
      {dialog?.kind === "delete" && (
        <ConfirmDialog
          open
          onOpenChange={close}
          title="Hapus invoice?"
          description={`Invoice ${dialog.row.invoiceNumber} (${dialog.row.memberName}) akan dihapus. Tindakan ini tidak bisa dibatalkan.`}
          confirmLabel="Hapus"
          destructive
          onConfirm={() => {
            setInvoices((list) => list.filter((i) => i.id !== dialog.row.id))
            protoToast("Invoice dihapus")
          }}
        />
      )}
    </div>
  )
}
