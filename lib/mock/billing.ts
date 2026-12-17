/**
 * Billing mock data (Keuangan › Billing) and the invented member pool shared by the Keuangan
 * screens. Every name, email, phone, plan price and invoice number is invented.
 *
 * Invoices are generated deterministically per period (no `Math.random`, no `new Date()`), so the
 * server and the browser render the same rows and screenshots stay stable. The totals of a period
 * are fitted to the Dashboard's Keuangan figures (`getFinanceSummary`) so both screens agree:
 * Lunas = billing realisasi, Jatuh Tempo = tidak perpanjang, Menunggu = sisa tagihan.
 */
import { MONTHS_ID } from "@/lib/format"
import { getFinanceSummary } from "@/lib/mock/dashboard"
import { MOCK_MONTH, MOCK_NOW, MOCK_YEAR } from "@/lib/mock/clock"

// ─── Basics ──────────────────────────────────────────────────────────────────

/** The mock "today" as a calendar day (`YYYY-MM-DD`). */
export const TODAY = "2026-12-17"

/** The mock current period. */
export const MOCK_PERIOD = { month: MOCK_MONTH, year: MOCK_YEAR }

export type MemberSource = "legacyApp" | "currentApp"

export const SOURCE_LABEL: Record<MemberSource, string> = {
  legacyApp: "Aplikasi Lama",
  currentApp: "Aplikasi Baru",
}

export type PlanName = "Basic" | "Standar" | "Pro" | "Premium" | "Enterprise"

export type Plan = {
  name: PlanName
  /** Invented monthly price in Rupiah. */
  price: number
  /** Scans per day the plan allows; the recommended plan is the smallest one that fits the average. */
  dailyLimit: number
}

export const plans: Plan[] = [
  { name: "Basic", price: 150_000, dailyLimit: 60 },
  { name: "Standar", price: 300_000, dailyLimit: 180 },
  { name: "Pro", price: 500_000, dailyLimit: 450 },
  { name: "Premium", price: 900_000, dailyLimit: 1_200 },
  { name: "Enterprise", price: 2_000_000, dailyLimit: 4_000 },
]

export const planByName = (name: string): Plan => plans.find((p) => p.name === name) ?? plans[0]

/** Smallest plan whose daily limit covers the average daily scans ("Paket Seharusnya"). */
export function recommendedPlan(avgDailyScans: number): PlanName {
  return (plans.find((p) => p.dailyLimit >= avgDailyScans) ?? plans[plans.length - 1]).name
}

export type SubscriptionType = "bulanan" | "tahunan"

export const SUBSCRIPTION_LABEL: Record<SubscriptionType, string> = { bulanan: "Bulanan", tahunan: "Tahunan" }

/** Months of a Tahunan plan the member does not pay for (annual price = price × 12 − discount). */
export const ANNUAL_DISCOUNT_MONTHS = 2

export type InvoiceStatus = "paid" | "pending" | "overdue"

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  paid: "Lunas",
  pending: "Menunggu",
  overdue: "Jatuh Tempo",
}

// ─── Period and date helpers ─────────────────────────────────────────────────

export function formatPeriodLabel(month: number, year: number): string {
  return `${MONTHS_ID[month - 1]} ${year}`
}

export function shiftPeriod(month: number, year: number, delta: number): { month: number; year: number } {
  const index = year * 12 + (month - 1) + delta
  return { month: (index % 12) + 1, year: Math.floor(index / 12) }
}

const pad = (n: number, width = 2) => String(n).padStart(width, "0")

/** `YYYY-MM-DD` from parts. */
export const dayString = (year: number, month: number, day: number) => `${year}-${pad(month)}-${pad(day)}`

/** Adds days to a `YYYY-MM-DD` string (calendar arithmetic in UTC, no time zone surprises). */
export function addDays(day: string, delta: number): string {
  const [y, m, d] = day.split("-").map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + delta))
  return dayString(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())
}

/** Whole days from `from` to `to` (both `YYYY-MM-DD`). */
export function diffDays(from: string, to: string): number {
  const toUtc = (s: string) => {
    const [y, m, d] = s.split("-").map(Number)
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((toUtc(to) - toUtc(from)) / 86_400_000)
}

/** Number of days in a month. */
export const daysInMonth = (month: number, year: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()

// ─── Deterministic randomness ────────────────────────────────────────────────

/** Small seeded generator (mulberry32). */
export function createRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pickWeighted<T>(rng: () => number, items: readonly T[], weights: readonly number[]): T {
  const total = weights.reduce((a, b) => a + b, 0)
  let r = rng() * total
  for (let i = 0; i < items.length; i++) {
    r -= weights[i]
    if (r < 0) return items[i]
  }
  return items[items.length - 1]
}

// ─── Member pool ─────────────────────────────────────────────────────────────

const FIRST_NAMES = [
  "Adi", "Bagas", "Citra", "Dewi", "Eko", "Fajar", "Gita", "Hendra", "Intan", "Joko",
  "Kirana", "Lukman", "Maya", "Nadia", "Oki", "Putri", "Rangga", "Sari", "Teguh", "Umar",
  "Vina", "Wahyu", "Yuni", "Zaki", "Anjani", "Bima", "Cahya", "Dimas", "Elsa", "Farhan",
]
const LAST_NAMES = [
  "Pratama", "Wijaya", "Santoso", "Lestari", "Hidayat", "Nugroho", "Saputra", "Kusuma", "Wibowo", "Rahayu",
  "Setiawan", "Maharani", "Permana", "Susanto", "Firmansyah", "Anggraini", "Kurniawan", "Utami", "Hartono", "Purnama",
  "Siregar", "Halim", "Gunawan", "Pangestu", "Budiman", "Salim", "Tanuwijaya", "Rachman", "Mulyadi", "Syahputra",
]

/** Unique invented full name for index `i` (900 combinations). */
export function inventedName(i: number): string {
  const first = i % 30
  const last = (Math.floor(i / 30) + first * 3) % 30
  return `${FIRST_NAMES[first]} ${LAST_NAMES[last]}`
}

export function inventedEmail(i: number): string {
  return `${inventedName(i).toLowerCase().replace(" ", ".")}@surel.example`
}

/** Clearly fake phone number (the 5550 block does not exist). */
export function inventedPhone(i: number): string {
  return `0812-5550-${pad(1000 + i, 4)}`
}

export type BillingMember = {
  id: string
  name: string
  email: string
  phone: string | null
  source: MemberSource
  planName: PlanName
  subscriptionType: SubscriptionType
  /** Last scan, ISO instant before `MOCK_NOW`. */
  lastScan: string
  /** Join day, `YYYY-MM-DD`. */
  joinedAt: string
  avgDailyScans: number
  /** Current expiry, `YYYY-MM-DD`; null for a few members without one. */
  expiredAt: string | null
}

const MEMBER_COUNT = 400

function buildMember(i: number): BillingMember {
  const rng = createRng(9_001 + i * 31)
  const planName = pickWeighted(rng, plans.map((p) => p.name), [0.35, 0.3, 0.2, 0.1, 0.05])
  const plan = planByName(planName)
  const subscriptionType: SubscriptionType = rng() < 0.28 ? "tahunan" : "bulanan"
  const source: MemberSource = rng() < 0.35 ? "legacyApp" : "currentApp"

  // Most members scanned in the last 3 days; the rest went quiet for a week to a few weeks.
  const quiet = rng() < 0.22
  const hoursAgo = quiet ? 24 * (8 + Math.floor(rng() * 32)) : Math.floor(rng() * 70) + 1
  const lastScan = new Date(MOCK_NOW.getTime() - hoursAgo * 3_600_000).toISOString()

  const isNew = rng() < 0.08
  const joinedAt = isNew
    ? addDays(TODAY, -(2 + Math.floor(rng() * 26)))
    : addDays(TODAY, -(40 + Math.floor(rng() * 1_000)))

  // Average scans: usually inside the plan's range, sometimes above it (the member should upgrade).
  const upgrade = rng() < 0.12
  const avgDailyScans = Math.max(3, Math.round(plan.dailyLimit * (upgrade ? 1.1 + rng() * 0.9 : 0.15 + rng() * 0.8)))

  let expiredAt: string | null
  const roll = rng()
  if (roll < 0.05) expiredAt = null
  else if (roll < 0.2) expiredAt = addDays(TODAY, -(1 + Math.floor(rng() * 60)))
  else expiredAt = addDays(TODAY, 1 + Math.floor(rng() * (subscriptionType === "tahunan" ? 330 : 38)))

  return {
    id: `M-${1001 + i}`,
    name: inventedName(i),
    email: inventedEmail(i),
    phone: rng() < 0.08 ? null : inventedPhone(i),
    source,
    planName,
    subscriptionType,
    lastScan,
    joinedAt,
    avgDailyScans,
    expiredAt,
  }
}

let memberPool: BillingMember[] | null = null

/** The 400 invented paying members that invoices, scan monitoring and strategies draw from. */
export function getMemberPool(): BillingMember[] {
  if (!memberPool) memberPool = Array.from({ length: MEMBER_COUNT }, (_, i) => buildMember(i))
  return memberPool
}

/** A member is active when they scanned within the last 7 days. */
export const isMemberActive = (lastScan: string) => MOCK_NOW.getTime() - new Date(lastScan).getTime() <= 7 * 86_400_000

/** A member counts as new when they joined within the last 30 days. */
export const isNewMember = (joinedAt: string) => diffDays(joinedAt, TODAY) <= 30

// ─── Invoice math (same rule as the source: Potongan = harga normal − jumlah) ─

export const periodMonths = (type: SubscriptionType | null) => (type === "tahunan" ? 12 : 1)

/** Normal price: plan price × months of the period; null without a plan price. */
export function normalPrice(planPrice: number | null, type: SubscriptionType | null): number | null {
  return planPrice && planPrice > 0 ? planPrice * periodMonths(type) : null
}

/** Potongan implied by the amount (never negative). */
export function discountOf(invoice: { planPrice: number | null; subscriptionType: SubscriptionType | null; amount: number }): number {
  const normal = normalPrice(invoice.planPrice, invoice.subscriptionType)
  return normal === null ? 0 : Math.max(normal - invoice.amount, 0)
}

/** Default invoice amount for a plan and subscription type (annual = price × (12 − discount months)). */
export function defaultAmount(planPrice: number, type: SubscriptionType): number {
  return type === "tahunan" ? planPrice * (12 - ANNUAL_DISCOUNT_MONTHS) : planPrice
}

export function invoiceNumber(prefix: string, month: number, year: number, seq: number): string {
  return `${prefix}-${pad(month)}${String(year).slice(-2)}-${pad(seq, 4)}`
}

export function receiptNumber(prefix: string, month: number, year: number, seq: number): string {
  return `${prefix}-${pad(month)}${String(year).slice(-2)}-${pad(seq, 3)}`
}

// ─── Invoices ────────────────────────────────────────────────────────────────

export type Invoice = {
  id: string
  invoiceNumber: string
  memberId: string
  memberName: string
  memberEmail: string
  memberPhone: string | null
  memberSource: MemberSource
  memberLastScan: string
  memberJoinedAt: string
  /** Current member expiry (`YYYY-MM-DD`). Marking an invoice Lunas does not move it. */
  memberExpiredAt: string | null
  planName: PlanName
  planPrice: number
  subscriptionType: SubscriptionType
  periodMonth: number
  periodYear: number
  amount: number
  /** Due day, `YYYY-MM-DD`. */
  dueDate: string
  status: InvoiceStatus
  receiptNumber: string | null
  /** Payment day, `YYYY-MM-DD`. */
  paidAt: string | null
  /** Name of the (fake) uploaded proof file. */
  paymentProof: string | null
  notes: string | null
  /** Amount of the previous payment, null for a member without payment history. */
  lastPaidAmount: number | null
  avgDailyScans: number
  forecastPlanName: PlanName
  isForecastEstimate: boolean
}

type Draft = { member: BillingMember; amount: number; status: InvoiceStatus }

/**
 * Builds the invoices of one period so that their totals per status equal the given targets.
 * The stream of members is deterministic; the last invoice of each status absorbs the remainder
 * (a hand-set amount, which the list shows as an extra Potongan).
 */
function fitInvoices(
  seed: number,
  offset: number,
  targets: Record<InvoiceStatus, number>,
  amountOf: (member: BillingMember) => number,
): Draft[] {
  const rng = createRng(seed)
  const pool = getMemberPool()
  const remaining = { ...targets }
  const drafts: Draft[] = []
  const last: Partial<Record<InvoiceStatus, Draft>> = {}

  for (let k = 0; k < MEMBER_COUNT; k++) {
    const open = (Object.keys(remaining) as InvoiceStatus[]).filter((s) => remaining[s] >= 1_000)
    if (open.length === 0) break
    const status = pickWeighted(rng, open, open.map((s) => remaining[s]))
    const member = pool[(k * 7 + offset) % MEMBER_COUNT]
    const base = amountOf(member)
    const amount = remaining[status] >= base ? base : remaining[status]
    remaining[status] -= amount
    const draft: Draft = { member, amount, status }
    drafts.push(draft)
    last[status] = draft
  }
  // A remainder under one invoice that could not be placed goes onto the last invoice of its status.
  for (const status of Object.keys(remaining) as InvoiceStatus[]) {
    if (remaining[status] > 0 && last[status]) last[status]!.amount += remaining[status]
  }
  return drafts
}

const cache = new Map<string, Invoice[]>()

/** Invoices of a billing period (month 1–12), ordered by due day. Fitted to the Dashboard figures. */
export function getInvoices(month: number, year: number): Invoice[] {
  const key = `${year}-${month}`
  const cached = cache.get(key)
  if (cached) return cached

  const finance = getFinanceSummary(month, year).billing
  const isCurrent = year === MOCK_YEAR && month === MOCK_MONTH
  const isFuture = year > MOCK_YEAR || (year === MOCK_YEAR && month > MOCK_MONTH)
  const targets: Record<InvoiceStatus, number> = {
    paid: finance.realisasi,
    overdue: finance.tidakPerpanjang,
    pending: finance.sisaTagihan,
  }
  const seed = year * 100 + month
  const drafts = fitInvoices(seed, month * 13 + year * 3, targets, (m) => {
    const price = planByName(m.planName).price
    return defaultAmount(price, m.subscriptionType)
  })

  const rng = createRng(seed * 7 + 1)
  const dim = daysInMonth(month, year)
  const dueDayOf = (status: InvoiceStatus): number => {
    if (isFuture) return 1 + Math.floor(rng() * dim)
    if (isCurrent) {
      if (status === "paid") return 2 + Math.floor(rng() * 19) // 2–20
      if (status === "overdue") return 1 + Math.floor(rng() * 15) // already past due
      return 17 + Math.floor(rng() * 12) // today or later
    }
    if (status === "pending") return Math.max(dim - 6, 1) + Math.floor(rng() * 5)
    return 1 + Math.floor(rng() * Math.min(dim, 28))
  }

  const dated = drafts
    .map((d) => ({ ...d, dueDate: dayString(year, month, Math.min(dueDayOf(d.status), dim)) }))
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : a.member.id < b.member.id ? -1 : 1))

  let paidSeq = 0
  const invoices: Invoice[] = dated.map((d, index) => {
    const { member } = d
    const price = planByName(member.planName).price
    const seq = index + 1
    const meta = createRng(seed * 131 + index)
    const paidAt = d.status === "paid" ? minDay(addDays(d.dueDate, -Math.floor(meta() * 4)), TODAY) : null
    const isNew = isNewMember(member.joinedAt)
    return {
      id: `inv-${year}${pad(month)}-${pad(seq, 3)}`,
      invoiceNumber: invoiceNumber("INV", month, year, seq),
      memberId: member.id,
      memberName: member.name,
      memberEmail: member.email,
      memberPhone: member.phone,
      memberSource: member.source,
      memberLastScan: member.lastScan,
      memberJoinedAt: member.joinedAt,
      memberExpiredAt: member.expiredAt === null ? null : addDays(d.dueDate, Math.floor(meta() * 8) - 2),
      planName: member.planName,
      planPrice: price,
      subscriptionType: member.subscriptionType,
      periodMonth: month,
      periodYear: year,
      amount: d.amount,
      dueDate: d.dueDate,
      status: d.status,
      receiptNumber: d.status === "paid" ? receiptNumber("PAY", month, year, ++paidSeq) : null,
      paidAt,
      paymentProof: d.status === "paid" ? `bukti-transfer-${pad(seq, 3)}.jpg` : null,
      notes: meta() < 0.06 ? "Minta perpanjangan diundur beberapa hari" : null,
      lastPaidAmount: isNew ? null : meta() < 0.75 ? d.amount : Math.round((d.amount * (0.8 + meta() * 0.3)) / 1_000) * 1_000,
      avgDailyScans: member.avgDailyScans,
      forecastPlanName: recommendedPlan(member.avgDailyScans),
      isForecastEstimate: isNew,
    }
  })

  cache.set(key, invoices)
  return invoices
}

function minDay(a: string, b: string) {
  return a < b ? a : b
}

// ─── Summaries ───────────────────────────────────────────────────────────────

export type BillingSummary = {
  totalAmount: number
  paidAmount: number
  paidCount: number
  pendingAmount: number
  pendingCount: number
  overdueAmount: number
  overdueCount: number
}

export function summarizeInvoices(invoices: Invoice[]): BillingSummary {
  const sum = (status: InvoiceStatus) => invoices.filter((i) => i.status === status).reduce((acc, i) => acc + i.amount, 0)
  const count = (status: InvoiceStatus) => invoices.filter((i) => i.status === status).length
  return {
    totalAmount: invoices.reduce((acc, i) => acc + i.amount, 0),
    paidAmount: sum("paid"),
    paidCount: count("paid"),
    pendingAmount: sum("pending"),
    pendingCount: count("pending"),
    overdueAmount: sum("overdue"),
    overdueCount: count("overdue"),
  }
}

export type PlanRevenueItem = { planName: PlanName; revenue: number; count: number }

/** Paid revenue per plan, biggest first. */
export function planRevenue(invoices: Invoice[]): PlanRevenueItem[] {
  return plans
    .map((p) => {
      const paid = invoices.filter((i) => i.status === "paid" && i.planName === p.name)
      return { planName: p.name, revenue: paid.reduce((acc, i) => acc + i.amount, 0), count: paid.length }
    })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.revenue - a.revenue)
}

/** Unpaid invoices of the mock month that fall due within 3 days of today. */
export function upcomingRenewals(): Invoice[] {
  const horizon = addDays(TODAY, 3)
  return getInvoices(MOCK_MONTH, MOCK_YEAR)
    .filter((i) => i.status === "pending" && i.dueDate >= TODAY && i.dueDate <= horizon)
    .slice(0, 6)
}

// ─── Scan monitoring ─────────────────────────────────────────────────────────

export type MemberStatus = "active" | "inactive" | "expired"

export const MEMBER_STATUS_LABEL: Record<MemberStatus, string> = { active: "Aktif", inactive: "Tidak aktif", expired: "Expired" }

export type ScanMonitoringRow = {
  id: string
  name: string
  email: string
  source: MemberSource
  subscriptionType: SubscriptionType
  status: MemberStatus
  isNew: boolean
  /** `YYYY-MM-DD`; null when the member has no expiry. */
  expiredAt: string | null
  /** Scans per day for the last 30 days, oldest first. */
  dailyScans: { date: string; count: number }[]
  notes: string
}

export const SCAN_WINDOW_DAYS = 30

const NOTE_SAMPLES = ["Sudah diingatkan lewat chat", "Menunggu transfer", "Toko libur panjang", "Minta turun paket", ""]

let scanRows: ScanMonitoringRow[] | null = null

/** Paying members with their daily scans of the last 30 days (the page shows the last 7, 14 or 30). */
export function getScanMonitoringRows(): ScanMonitoringRow[] {
  if (scanRows) return scanRows
  scanRows = getMemberPool()
    .slice(0, 64)
    .map((m, i) => {
      const rng = createRng(4_000 + i * 17)
      const expired = m.expiredAt !== null && m.expiredAt < TODAY
      const status: MemberStatus = expired ? "expired" : isMemberActive(m.lastScan) ? "active" : "inactive"
      const silentFrom = status === "active" ? 99 : Math.min(diffDays(m.lastScan.slice(0, 10), TODAY), 30)
      const dailyScans = Array.from({ length: SCAN_WINDOW_DAYS }, (_, d) => {
        const daysAgo = SCAN_WINDOW_DAYS - 1 - d
        const quiet = status !== "active" && daysAgo < silentFrom
        const weekend = new Date(`${addDays(TODAY, -daysAgo)}T00:00:00Z`).getUTCDay() === 0
        const base = quiet ? 0 : m.avgDailyScans * (weekend ? 0.55 : 0.8 + rng() * 0.45)
        return { date: addDays(TODAY, -daysAgo), count: Math.round(base) }
      })
      return {
        id: m.id,
        name: m.name,
        email: m.email,
        source: m.source,
        subscriptionType: m.subscriptionType,
        status,
        isNew: isNewMember(m.joinedAt),
        expiredAt: m.expiredAt,
        dailyScans,
        notes: NOTE_SAMPLES[Math.floor(rng() * NOTE_SAMPLES.length)],
      }
    })
  return scanRows
}
