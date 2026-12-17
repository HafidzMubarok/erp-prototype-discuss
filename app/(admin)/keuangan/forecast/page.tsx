import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { routeMetadata } from "@/lib/nav"
import { ForecastView } from "./_components/forecast-view"

export const metadata = routeMetadata("/keuangan/forecast")

export default function Page() {
  return (
    <PageContainer>
      <PageHeader title="Forecast" description="Proyeksi pemasukan, pengeluaran, dan laba/rugi 12 bulan" />
      <ForecastView />
    </PageContainer>
  )
}
