import { routeMetadata } from "@/lib/nav"
import { ArchiveView } from "../_components/archive-view"

export const metadata = routeMetadata("/keuangan/konversi-trial/archive")

export default function Page() {
  return <ArchiveView />
}
