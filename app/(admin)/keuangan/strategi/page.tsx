import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { routeMetadata } from "@/lib/nav"
import { StrategyView } from "./_components/strategy-view"

export const metadata = routeMetadata("/keuangan/strategi")

export default function Page() {
  return (
    <PageContainer>
      <PageHeader title="Strategi" description="Simulasi pemasukan bulanan: kelompokkan member dan hitung perkiraannya" />
      <StrategyView />
    </PageContainer>
  )
}
