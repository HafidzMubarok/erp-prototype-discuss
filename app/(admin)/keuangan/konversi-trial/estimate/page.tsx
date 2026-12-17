import { routeMetadata } from "@/lib/nav"
import { EstimateView } from "../_components/estimate-view"

export const metadata = routeMetadata("/keuangan/konversi-trial/estimate")

export default function Page() {
  return <EstimateView />
}
