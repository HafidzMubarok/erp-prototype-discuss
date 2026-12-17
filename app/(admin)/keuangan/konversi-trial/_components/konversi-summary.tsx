import { RiLineChartLine, RiTimeLine, RiTrophyLine, RiFlagLine } from "@remixicon/react"

import { StatCard, StatGrid } from "@/components/layout/stat-card"
import { formatRupiah, formatRupiahOrDash } from "@/lib/format"
import { formatPeriodLabel } from "@/lib/mock/billing"
import type { KonversiInvoice } from "@/lib/mock/konversi-trial"
import { konversiTarget } from "@/lib/mock/konversi-trial"

/**
 * Konversi figures of ONE period, also on the tabs that list every period; the note names the
 * month so the cards are not read as the totals of the table below.
 */
export function KonversiSummary({ month, year, invoices }: { month: number; year: number; invoices: KonversiInvoice[] }) {
  const inPeriod = invoices.filter((i) => i.periodMonth === month && i.periodYear === year && !i.archivedAt)
  const realisasi = inPeriod.filter((i) => i.status === "paid").reduce((a, i) => a + i.amount, 0)
  const estimasi = inPeriod.filter((i) => i.status === "pending").reduce((a, i) => a + i.amount, 0)
  const target = konversiTarget(month, year)
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground">
        Ringkasan periode <span className="font-medium text-foreground/80">{formatPeriodLabel(month, year)}</span>
      </p>
      <StatGrid size="money">
        <StatCard
          size="money"
          label="Target Konversi"
          value={formatRupiahOrDash(target)}
          subLabel={target === null ? "Belum diset — atur di Dashboard" : "Target manual"}
          icon={<RiFlagLine />}
        />
        <StatCard size="money" tone="highlight" label="Realisasi" value={formatRupiah(realisasi)} subLabel="Konversi sudah dibayar" icon={<RiTrophyLine />} />
        <StatCard size="money" label="Estimasi Konversi" status="warning" value={formatRupiah(estimasi)} subLabel="Invoice tertunda" icon={<RiTimeLine />} />
        <StatCard
          size="money"
          label="Total Kekurangan"
          value={target === null ? "-" : formatRupiah(Math.max(target - realisasi, 0))}
          subLabel="Target konversi − realisasi"
          icon={<RiLineChartLine />}
        />
      </StatGrid>
    </div>
  )
}
