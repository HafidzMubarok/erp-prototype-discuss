import { routeMetadata } from "@/lib/nav"
import { PaidView } from "../_components/paid-view"

export const metadata = routeMetadata("/keuangan/konversi-trial/list")

export default function Page() {
  return <PaidView />
}
