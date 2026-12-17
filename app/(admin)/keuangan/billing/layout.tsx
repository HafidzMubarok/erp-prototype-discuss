import { RiCalendarLine, RiListCheck2, RiScan2Line } from "@remixicon/react"

import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { FinanceTabs, type FinanceTab } from "../_components/finance-tabs"

const tabs: FinanceTab[] = [
  { href: "/keuangan/billing/invoice-list", label: "Daftar", icon: <RiListCheck2 />, alsoActiveOn: ["/keuangan/billing"] },
  { href: "/keuangan/billing/calendar", label: "Kalender", icon: <RiCalendarLine /> },
  { href: "/keuangan/billing/scan-monitoring", label: "Monitoring Scan", icon: <RiScan2Line /> },
]

/** Billing section: title, tabs (Daftar, Kalender, Monitoring Scan) and the active view. */
export default function BillingLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageContainer>
      <PageHeader title="Billing" description="Kelola tagihan & langganan member" />
      <FinanceTabs tabs={tabs} />
      {children}
    </PageContainer>
  )
}
