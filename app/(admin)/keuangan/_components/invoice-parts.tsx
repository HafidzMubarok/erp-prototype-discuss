"use client"

import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import { INVOICE_STATUS_LABEL, type InvoiceStatus } from "@/lib/mock/billing"
import { cn } from "@/lib/utils"

const statusTone: Record<InvoiceStatus, StatusTone> = { paid: "success", pending: "warning", overdue: "danger" }

/** Lunas / Menunggu / Jatuh Tempo as the shared status badge. */
export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return <StatusBadge tone={statusTone[status]}>{INVOICE_STATUS_LABEL[status]}</StatusBadge>
}

/** Name over email, as in every member column of the source. */
export function MemberCell({ name, email, children }: { name: string; email: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-w-40 flex-col">
      <span className="text-sm font-medium">{name}</span>
      <span className="text-xs text-muted-foreground">{email}</span>
      {children && <div className="mt-1 flex flex-wrap gap-1">{children}</div>}
    </div>
  )
}

/** Dimmed dash for a cell without a value. */
export const EmptyCell = <span className="text-muted-foreground/60">—</span>

/** Table header cell that right-aligns money columns. */
export const numericHead = "text-right"

/** Card that wraps a table: border, rounded, scrolls sideways on its own below the content width. */
export function TableCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("overflow-hidden rounded-lg border bg-card", className)}>{children}</div>
}

/** Small caption under a figure or form field. */
export function Hint({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-xs text-muted-foreground", className)}>{children}</p>
}
