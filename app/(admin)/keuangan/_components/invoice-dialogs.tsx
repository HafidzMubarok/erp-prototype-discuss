"use client"

import { RiDownloadLine, RiImageLine } from "@remixicon/react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { APP_NAME } from "@/components/layout/brand"
import { formatDate, formatRupiah } from "@/lib/format"
import { SUBSCRIPTION_LABEL, discountOf, formatPeriodLabel, normalPrice, type PlanName, type SubscriptionType } from "@/lib/mock/billing"
import { protoToast } from "./prototype"

/** Yes/no confirmation. `destructive` styles the confirm button red. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  destructive,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: React.ReactNode
  confirmLabel: string
  destructive?: boolean
  onConfirm: () => void
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? "destructive" : "default"}
            onClick={() => {
              onConfirm()
              onOpenChange(false)
            }}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** Fake bank details printed on documents. Clearly not a real account. */
export const FAKE_BANK = {
  bank: "Bank Contoh",
  account: "0000-000-0000",
  holder: "Sentra Contoh (rekening fiktif)",
}

/** What a printed invoice or receipt shows. */
export type DocumentData = {
  number: string
  memberName: string
  memberEmail: string
  planName: PlanName
  planPrice: number | null
  subscriptionType: SubscriptionType | null
  amount: number
  periodMonth: number
  periodYear: number
  dueDate: string
  paidAt?: string | null
  /** Receipt number, for the receipt view. */
  receiptNumber?: string | null
}

function Row({ label, value, strong, tone }: { label: string; value: React.ReactNode; strong?: boolean; tone?: "destructive" }) {
  return (
    <div className={`flex justify-between gap-4 py-1.5 text-sm ${strong ? "border-t pt-2.5 font-semibold" : ""}`}>
      <span className="text-muted-foreground">{label}</span>
      <span className={`text-right tabular-nums ${tone === "destructive" ? "text-destructive" : ""}`}>{value}</span>
    </div>
  )
}

/**
 * Preview of the printable invoice ("Cetak invoice") or payment receipt ("Kwitansi"). The source
 * renders a PDF; the prototype shows the same content as a sheet, and Unduh only shows a toast.
 */
export function DocumentDialog({
  kind,
  open,
  onOpenChange,
  data,
}: {
  kind: "invoice" | "receipt"
  open: boolean
  onOpenChange: (open: boolean) => void
  data: DocumentData
}) {
  const isReceipt = kind === "receipt"
  const normal = normalPrice(data.planPrice, data.subscriptionType)
  const discount = discountOf({ planPrice: data.planPrice, subscriptionType: data.subscriptionType, amount: data.amount })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isReceipt ? "Kwitansi pembayaran" : "Cetak invoice"} — {isReceipt ? data.receiptNumber ?? data.number : data.number}</DialogTitle>
          <DialogDescription>Pratinjau dokumen. Di versi sebenarnya dokumen ini diunduh sebagai PDF.</DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border bg-background p-4">
          <div className="flex items-start justify-between gap-3 border-b pb-3">
            <div>
              <p className="text-base font-bold">{APP_NAME}</p>
              <p className="text-xs text-muted-foreground">Jl. Contoh No. 1, Kota Contoh</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold uppercase">{isReceipt ? "Kwitansi" : "Invoice"}</p>
              <p className="font-mono text-xs">{isReceipt ? data.receiptNumber ?? data.number : data.number}</p>
            </div>
          </div>
          <div className="grid gap-0.5 py-3 text-sm">
            <span className="text-xs text-muted-foreground">{isReceipt ? "Diterima dari" : "Ditagihkan kepada"}</span>
            <span className="font-medium">{data.memberName}</span>
            <span className="text-xs text-muted-foreground">{data.memberEmail}</span>
          </div>
          <div className="border-t pt-2">
            <Row label="Paket" value={`${data.planName}${data.subscriptionType ? ` (${SUBSCRIPTION_LABEL[data.subscriptionType]})` : ""}`} />
            <Row label="Periode" value={formatPeriodLabel(data.periodMonth, data.periodYear)} />
            {normal !== null && <Row label="Harga normal" value={formatRupiah(normal)} />}
            {discount > 0 && <Row label="Potongan" value={`− ${formatRupiah(discount)}`} tone="destructive" />}
            <Row label={isReceipt ? "Jumlah dibayar" : "Jumlah tagihan"} value={formatRupiah(data.amount)} strong />
            {isReceipt ? (
              <Row label="Tanggal bayar" value={data.paidAt ? formatDate(data.paidAt) : "-"} />
            ) : (
              <Row label="Jatuh tempo" value={formatDate(data.dueDate)} />
            )}
          </div>
          {!isReceipt && (
            <div className="mt-3 rounded-md bg-muted/50 p-3 text-xs">
              <p className="mb-1 font-semibold">Pembayaran lewat transfer bank</p>
              <p>{FAKE_BANK.bank} · {FAKE_BANK.account}</p>
              <p>a.n. {FAKE_BANK.holder}</p>
              <p className="mt-1 text-muted-foreground">Rekening di atas fiktif; tidak ada payment gateway.</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
          <Button
            onClick={() => {
              protoToast(isReceipt ? "Kwitansi PDF dibuat" : "Invoice PDF dibuat")
              onOpenChange(false)
            }}
          >
            <RiDownloadLine /> Unduh PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** "Bukti Pembayaran": placeholder for the uploaded transfer proof. */
export function ProofDialog({
  open,
  onOpenChange,
  number,
  fileName,
  amount,
  paidAt,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  number: string
  fileName: string | null
  amount: number
  paidAt: string | null
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bukti Pembayaran — {number}</DialogTitle>
          <DialogDescription>
            {formatRupiah(amount)} · dibayar {paidAt ? formatDate(paidAt) : "-"}
          </DialogDescription>
        </DialogHeader>
        {fileName ? (
          <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/40 text-muted-foreground">
            <RiImageLine className="size-8" />
            <span className="text-sm">{fileName}</span>
            <span className="text-xs">Gambar bukti transfer (contoh)</span>
          </div>
        ) : (
          <p className="rounded-lg border border-dashed px-3 py-8 text-center text-sm text-muted-foreground">Belum ada bukti pembayaran yang diunggah.</p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
