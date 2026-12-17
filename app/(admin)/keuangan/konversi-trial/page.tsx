import { routeMetadata } from "@/lib/nav"
import { PaidView } from "./_components/paid-view"

export const metadata = routeMetadata("/keuangan/konversi-trial")

// The section root shows the first tab (Sudah Bayar), like the source's redirect to /list.
export default function Page() {
  return <PaidView />
}
