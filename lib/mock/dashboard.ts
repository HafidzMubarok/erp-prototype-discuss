/**
 * Dashboard figures (mock). Shapes mirror what each dashboard section shows; numbers are invented
 * but kept internally consistent (parts add up to their totals where the UI implies they should).
 */
import { MOCK_MONTH, MOCK_YEAR } from "@/lib/mock/clock"

/** Preset ranges offered by the date filters on the dashboard. */
export type PeriodKey = "all" | "this-month" | "this-week" | "last-30"

export const periodOptions: { value: PeriodKey; label: string }[] = [
  { value: "all", label: "Semua waktu" },
  { value: "this-month", label: "Bulan ini" },
  { value: "this-week", label: "Minggu ini" },
  { value: "last-30", label: "30 hari terakhir" },
]

// ─── Sales ───────────────────────────────────────────────────────────────────

export type SalesSummary = {
  total: number
  new: number
  qualified: number
  edukasi: number
  trial: number
  followUp: number
  deal: number
  lost: number
}

/** Leads by lead date. */
export const salesByPeriod: Record<PeriodKey, SalesSummary> = {
  all: { total: 1284, new: 212, qualified: 168, edukasi: 141, trial: 236, followUp: 119, deal: 287, lost: 121 },
  "this-month": { total: 214, new: 58, qualified: 31, edukasi: 24, trial: 39, followUp: 18, deal: 29, lost: 15 },
  "this-week": { total: 61, new: 22, qualified: 9, edukasi: 7, trial: 11, followUp: 5, deal: 4, lost: 3 },
  "last-30": { total: 236, new: 63, qualified: 35, edukasi: 27, trial: 42, followUp: 21, deal: 31, lost: 17 },
}

// ─── Trial ───────────────────────────────────────────────────────────────────

/** Trial registrations are always counted over this rolling window. */
export const TRIAL_WINDOW_DAYS = 30

export type TrialSummary = {
  total: number
  /** Count per last history action, in the order of the Trial page tabs. */
  historyActions: { key: string; label: string; count: number }[]
  noHistory: number
}

export const trialSummary: TrialSummary = {
  total: 148,
  historyActions: [
    { key: "resi-packing", label: "Jelaskan Resi Packing", count: 31 },
    { key: "alat-scanner", label: "Alat Scanner", count: 18 },
    { key: "integrasi", label: "Jelaskan Integrasi", count: 26 },
    { key: "siap-konversi", label: "Siap Konversi", count: 22 },
    { key: "retensi", label: "Retensi", count: 14 },
  ],
  noHistory: 37,
}

// ─── Member baru ─────────────────────────────────────────────────────────────

export type NewMemberSummary = {
  total: number
  untrained: number
  trained: number
  /** Scan status; covers only members that have not expired, so it does not add up to total. */
  active: number
  inactive: number
  integrated: number
  manual: number
}

export const newMemberSummary: NewMemberSummary = {
  total: 64,
  untrained: 19,
  trained: 45,
  active: 47,
  inactive: 12,
  integrated: 41,
  manual: 23,
}

// ─── Member ──────────────────────────────────────────────────────────────────

export type MemberSummary = {
  total: number
  active: number
  /** Paying members still on the older app version / on the current one. */
  legacyApp: number
  currentApp: number
  basic: number
  standarPro: number
  premiumEnterprise: number
  inactive: number
  expired: number
}

/** Members by expiry date. */
export const membersByPeriod: Record<PeriodKey, MemberSummary> = {
  all: {
    total: 2318,
    active: 1642,
    legacyApp: 486,
    currentApp: 1156,
    basic: 912,
    standarPro: 1004,
    premiumEnterprise: 402,
    inactive: 377,
    expired: 299,
  },
  "this-month": {
    total: 196,
    active: 121,
    legacyApp: 38,
    currentApp: 83,
    basic: 84,
    standarPro: 79,
    premiumEnterprise: 33,
    inactive: 41,
    expired: 34,
  },
  "this-week": {
    total: 52,
    active: 30,
    legacyApp: 9,
    currentApp: 21,
    basic: 24,
    standarPro: 19,
    premiumEnterprise: 9,
    inactive: 13,
    expired: 9,
  },
  "last-30": {
    total: 205,
    active: 126,
    legacyApp: 40,
    currentApp: 86,
    basic: 88,
    standarPro: 82,
    premiumEnterprise: 35,
    inactive: 43,
    expired: 36,
  },
}

// ─── Keuangan ────────────────────────────────────────────────────────────────

export type FinanceSummary = {
  /** Billing plan + trial conversion target. */
  monthlyTarget: number
  /** Paid billing + paid trial conversions. */
  totalRealisasi: number
  kurang: number
  /** Entered by hand each month; null until someone sets it. */
  estimatedExpense: number | null
  /** Null while the expense is not set. */
  profitLoss: number | null
  billing: {
    rencana: number
    realisasi: number
    tidakPerpanjang: number
    sisaTagihan: number
    totalKekurangan: number
  }
  konversi: {
    /** Entered by hand each month; null until someone sets it. */
    target: number | null
    realisasi: number
    estimasi: number
    totalKekurangan: number
  }
}

type FinanceInput = {
  rencana: number
  billingPaid: number
  overdue: number
  konversiTarget: number | null
  konversiPaid: number
  konversiPending: number
  expense: number | null
}

// Seeds per month of the mock year; other years are scaled from these.
const financeSeeds: FinanceInput[] = [
  { rencana: 182_400_000, billingPaid: 161_250_000, overdue: 9_800_000, konversiTarget: 45_000_000, konversiPaid: 41_700_000, konversiPending: 2_400_000, expense: 128_000_000 },
  { rencana: 176_900_000, billingPaid: 158_300_000, overdue: 8_650_000, konversiTarget: 45_000_000, konversiPaid: 38_950_000, konversiPending: 3_100_000, expense: 124_500_000 },
  { rencana: 188_200_000, billingPaid: 170_400_000, overdue: 7_900_000, konversiTarget: 50_000_000, konversiPaid: 52_300_000, konversiPending: 1_800_000, expense: 131_000_000 },
  { rencana: 191_750_000, billingPaid: 168_900_000, overdue: 11_200_000, konversiTarget: 50_000_000, konversiPaid: 44_600_000, konversiPending: 2_950_000, expense: 133_200_000 },
  { rencana: 195_300_000, billingPaid: 176_800_000, overdue: 9_100_000, konversiTarget: 55_000_000, konversiPaid: 49_800_000, konversiPending: 3_400_000, expense: 136_000_000 },
  { rencana: 199_850_000, billingPaid: 181_200_000, overdue: 8_300_000, konversiTarget: 55_000_000, konversiPaid: 57_100_000, konversiPending: 2_200_000, expense: 138_750_000 },
  { rencana: 204_100_000, billingPaid: 183_900_000, overdue: 10_450_000, konversiTarget: 60_000_000, konversiPaid: 53_400_000, konversiPending: 4_100_000, expense: 141_000_000 },
  { rencana: 208_600_000, billingPaid: 190_250_000, overdue: 8_900_000, konversiTarget: 60_000_000, konversiPaid: 58_850_000, konversiPending: 2_700_000, expense: 143_500_000 },
  { rencana: 212_300_000, billingPaid: 192_700_000, overdue: 9_600_000, konversiTarget: 65_000_000, konversiPaid: 61_200_000, konversiPending: 3_300_000, expense: 146_000_000 },
  { rencana: 218_450_000, billingPaid: 197_800_000, overdue: 10_100_000, konversiTarget: 65_000_000, konversiPaid: 59_400_000, konversiPending: 3_900_000, expense: 149_200_000 },
  { rencana: 223_900_000, billingPaid: 201_350_000, overdue: 11_800_000, konversiTarget: 70_000_000, konversiPaid: 66_750_000, konversiPending: 2_600_000, expense: 152_000_000 },
  // The current month is still running, and its expense estimate has not been entered yet.
  { rencana: 229_600_000, billingPaid: 148_900_000, overdue: 6_250_000, konversiTarget: 70_000_000, konversiPaid: 38_400_000, konversiPending: 14_600_000, expense: null },
]

const round = (value: number) => Math.round(value / 50_000) * 50_000

function buildFinance(input: FinanceInput): FinanceSummary {
  const sisaTagihan = Math.max(input.rencana - input.billingPaid - input.overdue, 0)
  const totalRealisasi = input.billingPaid + input.konversiPaid
  const monthlyTarget = input.rencana + (input.konversiTarget ?? 0)
  return {
    monthlyTarget,
    totalRealisasi,
    kurang: Math.max(monthlyTarget - totalRealisasi, 0),
    estimatedExpense: input.expense,
    profitLoss: input.expense == null ? null : totalRealisasi - input.expense,
    billing: {
      rencana: input.rencana,
      realisasi: input.billingPaid,
      tidakPerpanjang: input.overdue,
      sisaTagihan,
      totalKekurangan: input.overdue + sisaTagihan,
    },
    konversi: {
      target: input.konversiTarget,
      realisasi: input.konversiPaid,
      estimasi: input.konversiPending,
      totalKekurangan: Math.max((input.konversiTarget ?? 0) - input.konversiPaid, 0),
    },
  }
}

/**
 * Finance summary for a month (1–12) and year. Months after the mock "now" have a plan but no
 * realisation yet.
 */
export function getFinanceSummary(month: number, year: number): FinanceSummary {
  const seed = financeSeeds[month - 1]
  const scale = 1 + (year - MOCK_YEAR) * 0.18
  const isFuture = year > MOCK_YEAR || (year === MOCK_YEAR && month > MOCK_MONTH)
  const scaled: FinanceInput = {
    rencana: round(seed.rencana * scale),
    billingPaid: isFuture ? 0 : round(seed.billingPaid * scale),
    overdue: isFuture ? 0 : round(seed.overdue * scale),
    konversiTarget: isFuture ? null : seed.konversiTarget == null ? null : round(seed.konversiTarget * scale),
    konversiPaid: isFuture ? 0 : round(seed.konversiPaid * scale),
    konversiPending: isFuture ? 0 : round(seed.konversiPending * scale),
    expense: isFuture || seed.expense == null ? null : round(seed.expense * scale),
  }
  return buildFinance(scaled)
}

/** Recompute derived figures after a hand-entered value changes (prototype-only, not saved). */
export function withManualFigures(
  summary: FinanceSummary,
  manual: { estimatedExpense?: number | null; konversiTarget?: number | null },
): FinanceSummary {
  const expense = manual.estimatedExpense !== undefined ? manual.estimatedExpense : summary.estimatedExpense
  const target = manual.konversiTarget !== undefined ? manual.konversiTarget : summary.konversi.target
  const monthlyTarget = summary.billing.rencana + (target ?? 0)
  return {
    ...summary,
    monthlyTarget,
    kurang: Math.max(monthlyTarget - summary.totalRealisasi, 0),
    estimatedExpense: expense,
    profitLoss: expense == null ? null : summary.totalRealisasi - expense,
    konversi: {
      ...summary.konversi,
      target,
      totalKekurangan: Math.max((target ?? 0) - summary.konversi.realisasi, 0),
    },
  }
}
