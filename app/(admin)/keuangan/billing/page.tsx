import { routeMetadata } from "@/lib/nav"
import { InvoiceListView } from "./_components/invoice-list-view"

export const metadata = routeMetadata("/keuangan/billing")

/** Billing opens on its first tab, the invoice list (same view as /keuangan/billing/invoice-list). */
export default function Page() {
  return <InvoiceListView />
}
