"use client"

import { useRef, useState } from "react"
import { RiEditLine, RiFileList3Line, RiReceiptLine, RiWallet3Line } from "@remixicon/react"

import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { StatCard, StatGrid } from "@/components/layout/stat-card"
import { formatRupiah, formatRupiahOrDash, MONTHS_ID } from "@/lib/format"
import { MOCK_MONTH, MOCK_YEAR } from "@/lib/mock/clock"
import { getFinanceSummary, withManualFigures, type ManualFigures } from "@/lib/mock/dashboard"
import { cn } from "@/lib/utils"
import { DashboardSection } from "./dashboard-section"

const monthItems = MONTHS_ID.map((label, index) => ({ value: String(index + 1), label }))
const yearItems = [MOCK_YEAR - 1, MOCK_YEAR, MOCK_YEAR + 1].map((year) => ({ value: String(year), label: String(year) }))

/**
 * A figure that is typed in by hand: click to edit, Enter or leaving the field saves, Escape
 * cancels, empty clears it. Prototype: the value lives in component state and resets on reload.
 */
function EditableAmount({ amount, onSave }: { amount: number | null; onSave: (value: number | null) => void }) {
  const [isEditing, setIsEditing] = useState(false)
  const [input, setInput] = useState("")
  // Enter saves and Escape unmounts the input; both would also fire onBlur. Save at most once.
  const settled = useRef(false)

  function start() {
    setInput(amount != null ? String(amount) : "")
    settled.current = false
    setIsEditing(true)
  }

  function finish(save: boolean) {
    if (settled.current) return
    settled.current = true
    setIsEditing(false)
    if (!save) return
    const next = input.trim() === "" ? null : Number(input)
    if (next === null || (Number.isFinite(next) && next >= 0)) onSave(next)
  }

  if (isEditing) {
    return (
      <Input
        autoFocus
        type="number"
        inputMode="numeric"
        min={0}
        step={100000}
        value={input}
        onChange={(event) => setInput(event.target.value)}
        onBlur={() => finish(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter") finish(true)
          if (event.key === "Escape") finish(false)
        }}
        placeholder="0"
        aria-label="Nilai dalam Rupiah"
        className="h-8 text-base font-semibold tabular-nums"
      />
    )
  }

  return (
    <button
      type="button"
      onClick={start}
      title="Klik untuk mengubah"
      className="-mx-1 flex items-center gap-1.5 rounded-md px-1 text-left whitespace-nowrap outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {amount === null ? <span className="text-base font-semibold text-muted-foreground">Belum diisi</span> : formatRupiahOrDash(amount)}
      <RiEditLine className="size-4 shrink-0 opacity-60" />
    </button>
  )
}

/** Sub-label of "Estimasi Pemasukan": distance to the monthly target, or the formula while unset. */
function estimatedIncomeSubLabel(gap: number | null): string {
  if (gap === null) return "Rencana penagihan + target konversi"
  if (gap > 0) return `Kurang ${formatRupiah(gap)} dari target bulanan`
  if (gap < 0) return `Lebih ${formatRupiah(-gap)} dari target bulanan`
  return "Sama dengan target bulanan"
}

export function FinanceSummarySection() {
  const [month, setMonth] = useState(MOCK_MONTH)
  const [year, setYear] = useState(MOCK_YEAR)
  // Hand-entered figures per "year-month", so switching months keeps what was typed.
  const [manual, setManual] = useState<Record<string, ManualFigures>>({})

  const key = `${year}-${month}`
  const summary = withManualFigures(getFinanceSummary(month, year), manual[key] ?? {})
  const setFigure = (field: keyof ManualFigures) => (value: number | null) =>
    setManual((prev) => ({ ...prev, [key]: { ...prev[key], [field]: value } }))

  const profit = summary.profitLoss
  const kurang = summary.kurang
  const billingHref = "/keuangan/billing/invoice-list"
  const konversiHref = "/keuangan/konversi-trial/list"

  return (
    <DashboardSection
      icon={<RiWallet3Line />}
      title="Keuangan"
      filter={
        <>
          <Select items={monthItems} value={String(month)} onValueChange={(v) => v && setMonth(Number(v))}>
            <SelectTrigger size="sm" className="w-32 bg-card text-xs" aria-label="Bulan">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {monthItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select items={yearItems} value={String(year)} onValueChange={(v) => v && setYear(Number(v))}>
            <SelectTrigger size="sm" className="w-24 bg-card text-xs" aria-label="Tahun">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {yearItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </>
      }
    >
      <StatGrid size="money">
        <StatCard
          size="money"
          label="Target Bulanan"
          value={<EditableAmount amount={summary.monthlyTarget} onSave={setFigure("monthlyTarget")} />}
          subLabel="Diisi manual per bulan"
        />
        <StatCard
          size="money"
          label="Estimasi Pemasukan"
          value={formatRupiahOrDash(summary.estimatedIncome)}
          subLabel={estimatedIncomeSubLabel(summary.estimatedIncomeGap)}
        />
        <StatCard
          size="money"
          tone="highlight"
          label="Total Realisasi"
          value={formatRupiahOrDash(summary.totalRealisasi)}
          subLabel="Billing lunas + konversi dibayar"
        />
        <StatCard
          size="money"
          label={kurang !== null && kurang < 0 ? "Lebih" : "Kurang"}
          status={kurang === null ? undefined : kurang > 0 ? "danger" : "success"}
          value={formatRupiahOrDash(kurang === null ? null : Math.abs(kurang))}
          subLabel={kurang === null ? "Isi target bulanan dulu" : "Target − total realisasi"}
        />
        <StatCard
          size="money"
          label="Est. Pengeluaran"
          value={<EditableAmount amount={summary.estimatedExpense} onSave={setFigure("estimatedExpense")} />}
          subLabel="Diisi manual per bulan"
        />
        <StatCard
          size="money"
          tone="primary"
          label={profit == null ? "Laba / Rugi" : profit >= 0 ? "Laba" : "Rugi"}
          status={profit == null ? undefined : profit >= 0 ? "success" : "danger"}
          value={<span className={cn(profit == null && "opacity-60")}>{formatRupiahOrDash(profit)}</span>}
          subLabel={profit == null ? "Isi estimasi pengeluaran dulu" : "Total realisasi − pengeluaran"}
        />
      </StatGrid>

      <DashboardSection level="sub" icon={<RiReceiptLine />} title="Billing">
        <StatGrid size="money">
          <StatCard size="money" label="Rencana Penagihan" value={formatRupiahOrDash(summary.billing.rencana)} subLabel="Total invoice billing" href={billingHref} />
          <StatCard size="money" label="Lunas" status="success" value={formatRupiahOrDash(summary.billing.realisasi)} subLabel="Realisasi: invoice lunas" href={billingHref} />
          <StatCard
            size="money"
            label="Tidak Perpanjang"
            status="danger"
            value={formatRupiahOrDash(summary.billing.tidakPerpanjang)}
            subLabel="Invoice overdue"
            href={billingHref}
          />
          <StatCard size="money" label="Sisa Tagihan" status="warning" value={formatRupiahOrDash(summary.billing.sisaTagihan)} subLabel="Invoice pending" href={billingHref} />
          <StatCard
            size="money"
            label="Total Kekurangan"
            value={formatRupiahOrDash(summary.billing.totalKekurangan)}
            subLabel="Overdue + pending"
            href={billingHref}
          />
        </StatGrid>
      </DashboardSection>

      <DashboardSection level="sub" icon={<RiFileList3Line />} title="Konversi Trial">
        <StatGrid size="money">
          {/* No link: a click inside the editor must not navigate away. */}
          <StatCard
            size="money"
            label="Target Konversi"
            value={<EditableAmount amount={summary.konversi.target} onSave={setFigure("konversiTarget")} />}
            subLabel="Diisi manual per bulan"
          />
          <StatCard size="money" label="Dibayar" status="success" value={formatRupiahOrDash(summary.konversi.realisasi)} subLabel="Realisasi: konversi dibayar" href={konversiHref} />
          <StatCard
            size="money"
            label="Estimasi Konversi"
            status="warning"
            value={formatRupiahOrDash(summary.konversi.estimasi)}
            subLabel="Invoice konversi tertunda"
            href="/keuangan/konversi-trial/pending"
          />
          <StatCard
            size="money"
            label="Total Kekurangan"
            value={formatRupiahOrDash(summary.konversi.totalKekurangan)}
            subLabel="Target konversi − dibayar"
            href={konversiHref}
          />
        </StatGrid>
      </DashboardSection>
    </DashboardSection>
  )
}
