import { RiFileList3Line, RiLightbulbLine, RiReceiptLine, RiStockLine } from "@remixicon/react"

import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { StatCard, StatGrid } from "@/components/layout/stat-card"
import { formatPercent, formatRupiah } from "@/lib/format"
import { MOCK_MONTH, MOCK_YEAR } from "@/lib/mock/clock"
import { getFinanceSummary } from "@/lib/mock/dashboard"
import { formatPeriodLabel } from "@/lib/mock/billing"
import { routeMetadata } from "@/lib/nav"

export const metadata = routeMetadata("/keuangan")

/**
 * Keuangan group page. The source redirects this URL to Billing; the prototype shows a small
 * landing page instead so the group (a candidate ERP module) has one overview of its four screens.
 */
export default function Page() {
  const summary = getFinanceSummary(MOCK_MONTH, MOCK_YEAR)
  const period = formatPeriodLabel(MOCK_MONTH, MOCK_YEAR)
  const billingPaid = summary.billing.rencana > 0 ? summary.billing.realisasi / summary.billing.rencana : 0

  return (
    <PageContainer>
      <PageHeader title="Keuangan" description={`Tagihan, konversi trial, forecast, dan strategi pemasukan · ${period}`} />
      <StatGrid size="money">
        <StatCard
          size="money"
          label="Billing"
          icon={<RiReceiptLine />}
          value={formatRupiah(summary.billing.realisasi)}
          subLabel={`Lunas ${formatPercent(billingPaid)} dari rencana ${formatRupiah(summary.billing.rencana)}`}
          href="/keuangan/billing"
        />
        <StatCard
          size="money"
          label="Konversi Trial"
          icon={<RiFileList3Line />}
          value={formatRupiah(summary.konversi.realisasi)}
          subLabel={`Dibayar · estimasi tertunda ${formatRupiah(summary.konversi.estimasi)}`}
          href="/keuangan/konversi-trial"
        />
        <StatCard
          size="money"
          label="Forecast"
          icon={<RiStockLine />}
          value="12 bulan"
          subLabel="Proyeksi pemasukan, pengeluaran, laba/rugi"
          href="/keuangan/forecast"
        />
        <StatCard
          size="money"
          label="Strategi"
          icon={<RiLightbulbLine />}
          value="Simulasi"
          subLabel="Perkiraan pemasukan per strategi"
          href="/keuangan/strategi"
        />
      </StatGrid>
      <p className="text-sm text-muted-foreground">
        Angka di atas sama dengan kartu Keuangan di Dashboard. Pilih salah satu bagian untuk membuka daftar dan detailnya.
      </p>
    </PageContainer>
  )
}
