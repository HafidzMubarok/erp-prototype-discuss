import { routeMetadata } from "@/lib/nav"
import { ReportList } from "./_components/report-list"

export const metadata = routeMetadata("/laporan-masalah")

export default function Page() {
  return <ReportList />
}
