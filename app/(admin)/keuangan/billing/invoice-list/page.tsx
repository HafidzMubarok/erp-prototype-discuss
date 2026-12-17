import { routeMetadata } from "@/lib/nav"
import { InvoiceListView } from "../_components/invoice-list-view"

export const metadata = routeMetadata("/keuangan/billing/invoice-list")

export default function Page() {
  return <InvoiceListView />
}
