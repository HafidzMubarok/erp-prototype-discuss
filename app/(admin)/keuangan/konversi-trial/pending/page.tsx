import { routeMetadata } from "@/lib/nav"
import { PendingView } from "../_components/pending-view"

export const metadata = routeMetadata("/keuangan/konversi-trial/pending")

export default function Page() {
  return <PendingView />
}
