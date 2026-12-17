"use client"

import { useState } from "react"
import { RiAddLine, RiLightbulbLine, RiMoneyDollarCircleLine, RiTargetLine, RiWalletLine } from "@remixicon/react"

import { StatCard, StatGrid } from "@/components/layout/stat-card"
import { Button } from "@/components/ui/button"
import { formatRupiahOrDash } from "@/lib/format"
import { MOCK_MONTH, MOCK_YEAR } from "@/lib/mock/clock"
import { formatPeriodLabel, shiftPeriod } from "@/lib/mock/billing"
import { getFinanceSummary } from "@/lib/mock/dashboard"
import { seedStrategyList, type Strategy } from "@/lib/mock/finance-plan"
import { Hint } from "../../_components/invoice-parts"
import { PeriodPicker } from "../../_components/period-picker"
import { protoToast } from "../../_components/prototype"
import { StrategyCard } from "./strategy-card"
import { StrategyNameDialog } from "./strategy-name-dialog"

/** Period figures (same ones as the Dashboard) and one card per strategy of the period. */
export function StrategyView() {
  const [period, setPeriod] = useState({ month: MOCK_MONTH, year: MOCK_YEAR })
  const [strategies, setStrategies] = useState<Strategy[]>(seedStrategyList)
  const [createOpen, setCreateOpen] = useState(false)
  const { month, year } = period
  const summary = getFinanceSummary(month, year)
  const list = strategies.filter((s) => s.month === month && s.year === year)

  const update = (id: string, next: Strategy | null) =>
    setStrategies((all) => all.flatMap((s) => (s.id !== id ? [s] : next ? [next] : [])))

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PeriodPicker
          month={month}
          year={year}
          onPrev={() => setPeriod(shiftPeriod(month, year, -1))}
          onNext={() => setPeriod(shiftPeriod(month, year, 1))}
          onChange={(m, y) => setPeriod({ month: m, year: y })}
        />
        <Button onClick={() => setCreateOpen(true)} className="w-full sm:w-auto">
          <RiAddLine /> Tambah strategi
        </Button>
      </div>

      <StatGrid size="money">
        <StatCard
          size="money"
          label="Target Bulanan"
          value={formatRupiahOrDash(summary.monthlyTarget)}
          subLabel={summary.monthlyTarget === null ? "Target bulanan belum diset (isi di Dashboard)" : "Diinput manual di Dashboard"}
          icon={<RiTargetLine />}
        />
        <StatCard size="money" label="Estimasi Pemasukan" value={formatRupiahOrDash(summary.estimatedIncome)} subLabel="Rencana penagihan + target konversi" icon={<RiMoneyDollarCircleLine />} />
        <StatCard size="money" tone="highlight" label="Realisasi" value={formatRupiahOrDash(summary.totalRealisasi)} subLabel="Billing lunas + konversi dibayar" icon={<RiWalletLine />} />
      </StatGrid>

      <div className="flex flex-col gap-4">
        {list.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed bg-card px-4 py-12 text-center">
            <RiLightbulbLine className="size-8 text-muted-foreground" />
            <div className="flex flex-col gap-1">
              <span className="font-semibold">Belum ada strategi untuk {formatPeriodLabel(month, year)}</span>
              <span className="text-sm text-muted-foreground">
                Buat strategi (mis. &quot;Sisa tagihan&quot; atau &quot;Cadangan&quot;), lalu tambah member untuk menghitung perkiraan pemasukan.
              </span>
            </div>
            <Button variant="outline" onClick={() => setCreateOpen(true)}>
              <RiAddLine /> Tambah strategi
            </Button>
          </div>
        ) : (
          list.map((s) => <StrategyCard key={s.id} strategy={s} onChange={(next) => update(s.id, next)} />)
        )}
      </div>

      <Hint>
        Bulanan dan Tahunan = nominal bila member membayar paket bulanan atau tahunan; default dari invoice periode ini, selain itu dari harga paket. Nilai bertanda{" "}
        <span className="rounded bg-highlight/25 px-1 text-foreground">kuning</span> diubah manual. Optimis = perkiraan nominal akhir per member; baris yang belum diisi tidak dihitung. Strategi hanya
        simulasi dan bisa dilihat serta diubah semua admin.
      </Hint>

      <StrategyNameDialog
        key={String(createOpen)}
        open={createOpen}
        onOpenChange={setCreateOpen}
        title={`Tambah strategi — ${formatPeriodLabel(month, year)}`}
        submitLabel="Buat"
        onSubmit={(name) => {
          setStrategies((all) => [
            ...all,
            { id: `st-${all.length + 1}-${month}-${year}`, month, year, name, updatedBy: "Rina Kartika", updatedAt: "2026-12-17T10:00:00+07:00", items: [] },
          ])
          protoToast(`Strategi "${name}" dibuat`)
        }}
      />
    </div>
  )
}
