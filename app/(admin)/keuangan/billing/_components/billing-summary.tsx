import { RiAlertLine, RiArrowDownLine, RiArrowUpLine, RiRefreshLine, RiTimeLine, RiWalletLine } from "@remixicon/react"

import { StatCard, StatGrid } from "@/components/layout/stat-card"
import { formatNumber, formatRupiah } from "@/lib/format"
import type { BillingSummary } from "@/lib/mock/billing"

function changeLabel(current: number, previous: number): { text: string; positive: boolean } {
  if (previous === 0 && current === 0) return { text: "Tidak ada data bulan lalu", positive: true }
  if (previous === 0) return { text: "+100% dari bulan lalu", positive: true }
  const pct = ((current - previous) / previous) * 100
  return { text: `${pct >= 0 ? "+" : ""}${pct.toLocaleString("id-ID", { maximumFractionDigits: 1 })}% dari bulan lalu`, positive: pct >= 0 }
}

/** The five figure cards on top of the invoice list and the calendar. */
export function BillingSummaryCards({ summary, prevPaidAmount }: { summary: BillingSummary; prevPaidAmount: number }) {
  const revenue = changeLabel(summary.paidAmount, prevPaidAmount)
  const invoiceCount = summary.paidCount + summary.pendingCount + summary.overdueCount
  return (
    <StatGrid size="money">
      <StatCard
        size="money"
        label="Rencana Penagihan"
        value={formatRupiah(summary.totalAmount)}
        subLabel={`${formatNumber(invoiceCount)} invoice bulan ini`}
        icon={<RiWalletLine />}
      />
      <StatCard
        size="money"
        tone="highlight"
        label="Revenue Bulan Ini"
        value={formatRupiah(summary.paidAmount)}
        subLabel={
          <span className="inline-flex items-center gap-1">
            {revenue.positive ? <RiArrowUpLine className="size-3" /> : <RiArrowDownLine className="size-3" />}
            {revenue.text}
          </span>
        }
      />
      <StatCard
        size="money"
        label="Invoice Tertunda"
        status="warning"
        value={formatRupiah(summary.pendingAmount)}
        subLabel={`${formatNumber(summary.pendingCount)} invoice tertunda`}
        icon={<RiTimeLine />}
      />
      <StatCard
        size="money"
        label="Jatuh Tempo"
        status="danger"
        value={formatRupiah(summary.overdueAmount)}
        subLabel={`${formatNumber(summary.overdueCount)} invoice telah jatuh tempo`}
        icon={<RiAlertLine />}
      />
      <StatCard
        size="money"
        label="Renewal Bulan Ini"
        value={`${formatNumber(summary.paidCount)}/${formatNumber(invoiceCount)}`}
        subLabel="Member akan diperpanjang"
        icon={<RiRefreshLine />}
      />
    </StatGrid>
  )
}
