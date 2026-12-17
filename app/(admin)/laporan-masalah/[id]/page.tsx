import { routeMetadata } from "@/lib/nav"
import { issueReports } from "@/lib/mock/laporan-masalah"
import { ReportDetail } from "../_components/report-detail"

export const metadata = routeMetadata("/laporan-masalah/[id]")

export function generateStaticParams() {
  return issueReports.map((r) => ({ id: r.id }))
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ReportDetail id={id} />
}
