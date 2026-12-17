/**
 * Mock data for Keuangan › Forecast and Strategi. Forecast months are derived from the Dashboard's
 * Keuangan figures (`getFinanceSummary`) so both screens agree; strategies are invented.
 */
import { getFinanceSummary } from "@/lib/mock/dashboard"
import { MOCK_MONTH, MOCK_YEAR } from "@/lib/mock/clock"
import { addDays, createRng, getMemberPool, planByName, type BillingMember } from "@/lib/mock/billing"

// ─── Forecast ────────────────────────────────────────────────────────────────

/** Rows an admin can change; the others are computed. */
export type ForecastInputRow = "existingMonthly" | "existingAnnual" | "newMembers" | "notRenewing" | "expenses"

export type ForecastMonthData = {
  month: number
  kind: "actual" | "forecast"
  isCurrent: boolean
  /** Actual months can be locked (read-only); null while open. */
  lock: { by: string; at: string } | null
  /** Automatic values (invoices for actual months, projection for forecast); null = nobody filled it in. */
  auto: Record<ForecastInputRow, number | null>
}

export type ForecastYearData = {
  year: number
  /** Average unpaid share of the last 3 completed months (0–1). */
  unpaidShare: number
  months: ForecastMonthData[]
}

const round50k = (v: number) => Math.round(v / 50_000) * 50_000
const MONTHLY_SHARE = 0.62

/** Unpaid share (tidak perpanjang ÷ rencana) averaged over Sep–Nov 2026. */
const unpaidShare = (() => {
  const shares = [9, 10, 11].map((m) => {
    const b = getFinanceSummary(m, MOCK_YEAR).billing
    return b.tidakPerpanjang / b.rencana
  })
  return shares.reduce((a, b) => a + b, 0) / shares.length
})()

export function getForecastYear(year: number): ForecastYearData {
  const months = Array.from({ length: 12 }, (_, i): ForecastMonthData => {
    const month = i + 1
    const summary = getFinanceSummary(month, year)
    const isCurrent = year === MOCK_YEAR && month === MOCK_MONTH
    const actual = year < MOCK_YEAR || (year === MOCK_YEAR && month < MOCK_MONTH)
    const existing = summary.billing.rencana
    const monthly = round50k(existing * MONTHLY_SHARE)
    const futureMonth = !actual && !isCurrent
    return {
      month,
      kind: actual ? "actual" : "forecast",
      isCurrent,
      // Months up to October of the mock year (and every earlier year) are already locked.
      lock: actual && (year < MOCK_YEAR || month <= 10) ? { by: "Rina Kartika", at: addDays(`${year}-${String(month).padStart(2, "0")}-01`, 33) } : null,
      auto: {
        existingMonthly: monthly,
        existingAnnual: existing - monthly,
        newMembers: actual ? summary.konversi.realisasi : summary.konversi.target,
        notRenewing: futureMonth ? round50k(existing * unpaidShare) : summary.billing.tidakPerpanjang,
        expenses: summary.estimatedExpense,
      },
    }
  })
  return { year, unpaidShare, months }
}

// ─── Strategi ────────────────────────────────────────────────────────────────

export type AmountBasis = "invoice" | "planPrice"

export type StrategyItem = {
  id: string
  member: Pick<BillingMember, "id" | "name" | "planName" | "source">
  /** Defaults from the member's invoice of the period or the plan price; null = no default. */
  defaultMonthly: number | null
  defaultAnnual: number | null
  basis: AmountBasis | null
  invoiceNumber: string | null
  noDefaultReason: string | null
  /** Manual values (override the defaults); null = not set. */
  monthlyAmount: number | null
  annualAmount: number | null
  optimisticAmount: number | null
}

export type Strategy = {
  id: string
  month: number
  year: number
  name: string
  updatedBy: string
  updatedAt: string
  items: StrategyItem[]
}

/** Builds a strategy row for a member with the defaults the source would show. */
export function makeStrategyItem(member: BillingMember, seed = 0): StrategyItem {
  const rng = createRng(member.id.length * 977 + Number(member.id.slice(2)) + seed)
  const price = planByName(member.planName).price
  const hasInvoice = rng() < 0.55
  const monthlyBase = price
  const annualBase = price * 10
  return {
    id: `si-${member.id}-${seed}`,
    member: { id: member.id, name: member.name, planName: member.planName, source: member.source },
    defaultMonthly: monthlyBase,
    defaultAnnual: annualBase,
    basis: hasInvoice ? "invoice" : "planPrice",
    invoiceNumber: hasInvoice ? `INV-1226-${String(10 + Math.floor(rng() * 150)).padStart(4, "0")}` : null,
    noDefaultReason: null,
    monthlyAmount: null,
    annualAmount: null,
    optimisticAmount: null,
  }
}

function seedStrategies(): Strategy[] {
  const pool = getMemberPool()
  const build = (name: string, id: string, picks: number[], overrides: Partial<StrategyItem>[]): Strategy => ({
    id,
    month: 12,
    year: 2026,
    name,
    updatedBy: "Rina Kartika",
    updatedAt: "2026-12-15T16:20:00+07:00",
    items: picks.map((p, i) => ({ ...makeStrategyItem(pool[p], 1), ...overrides[i] })),
  })
  const sisa = build("Sisa tagihan", "st-1", [12, 31, 58, 77, 104], [
    { optimisticAmount: 450_000 },
    { monthlyAmount: 250_000, optimisticAmount: 250_000 },
    { optimisticAmount: 2_700_000 },
    {},
    { optimisticAmount: 900_000 },
  ])
  const cadangan = build("Cadangan", "st-2", [140, 166, 201, 233], [
    { optimisticAmount: 500_000 },
    { defaultMonthly: null, defaultAnnual: null, basis: null, invoiceNumber: null, noDefaultReason: "paket tanpa harga" },
    { optimisticAmount: 1_500_000, annualAmount: 4_000_000 },
    { optimisticAmount: 300_000 },
  ])
  return [sisa, cadangan]
}

export const seedStrategyList: Strategy[] = seedStrategies()
