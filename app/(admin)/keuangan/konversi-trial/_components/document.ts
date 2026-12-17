import type { DocumentData } from "../../_components/invoice-dialogs"
import type { KonversiInvoice } from "@/lib/mock/konversi-trial"

/** What the invoice / receipt preview shows for a conversion invoice. */
export function toDocument(row: KonversiInvoice): DocumentData {
  return {
    number: row.invoiceNumber,
    memberName: row.memberName,
    memberEmail: row.memberEmail,
    planName: row.planName,
    planPrice: row.planPrice,
    subscriptionType: row.subscriptionType,
    amount: row.amount,
    periodMonth: row.periodMonth,
    periodYear: row.periodYear,
    dueDate: row.dueDate,
    paidAt: row.paidAt,
    receiptNumber: row.receiptNumber,
  }
}
