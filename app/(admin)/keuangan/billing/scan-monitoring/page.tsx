import { routeMetadata } from "@/lib/nav"
import { ScanMonitoringView } from "../_components/scan-monitoring-view"

export const metadata = routeMetadata("/keuangan/billing/scan-monitoring")

export default function Page() {
  return <ScanMonitoringView />
}
