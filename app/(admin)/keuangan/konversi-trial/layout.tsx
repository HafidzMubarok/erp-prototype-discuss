import { RiArchiveLine, RiCalculatorLine, RiListCheck2, RiTimeLine } from "@remixicon/react"

import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { FinanceTabs, type FinanceTab } from "../_components/finance-tabs"

const tabs: FinanceTab[] = [
  { href: "/keuangan/konversi-trial/list", label: "Sudah Bayar", icon: <RiListCheck2 />, alsoActiveOn: ["/keuangan/konversi-trial"] },
  { href: "/keuangan/konversi-trial/pending", label: "Tertunda", icon: <RiTimeLine /> },
  { href: "/keuangan/konversi-trial/estimate", label: "Siap Konversi", icon: <RiCalculatorLine /> },
  { href: "/keuangan/konversi-trial/archive", label: "Arsip", icon: <RiArchiveLine /> },
]

/** Konversi Trial section: title, the four tabs and the active view. */
export default function KonversiTrialLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageContainer>
      <PageHeader title="Konversi Trial" description="Invoice member trial yang beralih ke paket berbayar" />
      <FinanceTabs tabs={tabs} />
      {children}
    </PageContainer>
  )
}
