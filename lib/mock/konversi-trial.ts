/**
 * Konversi Trial mock data (the trial-to-paid conversions of Keuangan). Members are invented trial
 * members (pool indices 500+, apart from the billing pool). Invoice numbers use the neutral
 * `KNV-mmYY-ssss` prefix, receipts `KPAY-mmYY-sss`.
 *
 * Per month of the mock year the totals are fitted to the Dashboard (`getFinanceSummary(...).konversi`):
 * paid invoices add up to "Dibayar" and pending ones to "Estimasi Konversi". Archived invoices are
 * extra paid invoices outside those totals.
 */
import { getFinanceSummary } from "@/lib/mock/dashboard"
import { MOCK_MONTH, MOCK_YEAR } from "@/lib/mock/clock"
import {
  TODAY,
  addDays,
  createRng,
  dayString,
  daysInMonth,
  defaultAmount,
  inventedEmail,
  inventedName,
  inventedPhone,
  invoiceNumber,
  planByName,
  plans,
  receiptNumber,
  type PlanName,
  type SubscriptionType,
} from "@/lib/mock/billing"

export type KonversiStatus = "paid" | "pending"

export type KonversiInvoice = {
  id: string
  invoiceNumber: string
  memberName: string
  memberEmail: string
  memberPhone: string | null
  planName: PlanName
  planPrice: number
  subscriptionType: SubscriptionType
  amount: number
  periodMonth: number
  periodYear: number
  /** Due day, `YYYY-MM-DD`. */
  dueDate: string
  status: KonversiStatus
  receiptNumber: string | null
  /** Payment day, `YYYY-MM-DD`. */
  paidAt: string | null
  /** Day the member converted, `YYYY-MM-DD`. */
  conversionDate: string | null
  /** Validity promised by the invoice, `YYYY-MM-DD`. */
  expiredAt: string | null
  paymentProof: string | null
  /** Day the invoice was created, `YYYY-MM-DD`. */
  createdAt: string
  /** Day it was archived, `YYYY-MM-DD`. */
  archivedAt: string | null
}

type TrialMember = { name: string; email: string; phone: string | null; planName: PlanName; subscriptionType: SubscriptionType }

const POOL_START = 500
const POOL_SIZE = 300

function trialMember(i: number): TrialMember {
  const rng = createRng(31_000 + i * 13)
  const planName = plans[Math.min(plans.length - 1, Math.floor(Math.pow(rng(), 1.6) * plans.length))].name
  return {
    name: inventedName(i),
    email: inventedEmail(i),
    phone: rng() < 0.1 ? null : inventedPhone(i),
    planName,
    subscriptionType: rng() < 0.45 ? "tahunan" : "bulanan",
  }
}

const members = Array.from({ length: POOL_SIZE }, (_, i) => trialMember(POOL_START + i))

/** Trial members that can be picked in the "Buat Invoice" / "Catat Konversi" dialogs. */
export const trialMembers = members

function build(month: number, year: number, targets: { paid: number; pending: number }): KonversiInvoice[] {
  const seed = year * 100 + month + 7
  const rng = createRng(seed)
  const remaining = { ...targets }
  const picks: { member: TrialMember; amount: number; status: KonversiStatus }[] = []
  const last: Partial<Record<KonversiStatus, number>> = {}
  for (let k = 0; k < POOL_SIZE; k++) {
    const open = (["paid", "pending"] as const).filter((s) => remaining[s] >= 1_000)
    if (open.length === 0) break
    const total = open.reduce((a, s) => a + remaining[s], 0)
    const status = rng() * total < remaining[open[0]] ? open[0] : open[open.length - 1]
    const member = members[(k * 7 + month * 11) % POOL_SIZE]
    const base = defaultAmount(planByName(member.planName).price, member.subscriptionType)
    const amount = remaining[status] >= base ? base : remaining[status]
    remaining[status] -= amount
    picks.push({ member, amount, status })
    last[status] = picks.length - 1
  }
  for (const s of ["paid", "pending"] as const) {
    if (remaining[s] > 0 && last[s] !== undefined) picks[last[s]!].amount += remaining[s]
  }

  const isCurrent = year === MOCK_YEAR && month === MOCK_MONTH
  const maxDay = isCurrent ? 17 : daysInMonth(month, year)
  const dated = picks
    .map((p) => ({ ...p, day: 1 + Math.floor(rng() * maxDay) }))
    .sort((a, b) => a.day - b.day)

  let paidSeq = 0
  return dated.map((p, index) => {
    const seq = index + 1
    const day = dayString(year, month, p.day)
    const price = planByName(p.member.planName).price
    const months = p.member.subscriptionType === "tahunan" ? 12 : 1
    const paid = p.status === "paid"
    return {
      id: `knv-${year}${String(month).padStart(2, "0")}-${seq}`,
      invoiceNumber: invoiceNumber("KNV", month, year, seq),
      memberName: p.member.name,
      memberEmail: p.member.email,
      memberPhone: p.member.phone,
      planName: p.member.planName,
      planPrice: price,
      subscriptionType: p.member.subscriptionType,
      amount: p.amount,
      periodMonth: month,
      periodYear: year,
      dueDate: addDays(day, 7),
      status: p.status,
      receiptNumber: paid ? receiptNumber("KPAY", month, year, ++paidSeq) : null,
      paidAt: paid ? day : null,
      conversionDate: paid ? day : null,
      expiredAt: paid ? addDays(day, months * 30) : null,
      paymentProof: paid ? `bukti-transfer-konversi-${seq}.jpg` : null,
      createdAt: day,
      archivedAt: null,
    }
  })
}

function buildArchived(): KonversiInvoice[] {
  return Array.from({ length: 12 }, (_, i) => {
    const month = 2 + (i % 9)
    const year = MOCK_YEAR
    const rng = createRng(77_000 + i)
    const member = members[(i * 17 + 5) % POOL_SIZE]
    const day = dayString(year, month, 3 + Math.floor(rng() * 20))
    const price = planByName(member.planName).price
    const months = member.subscriptionType === "tahunan" ? 12 : 1
    const seq = 900 + i
    return {
      id: `knv-arsip-${i + 1}`,
      invoiceNumber: invoiceNumber("KNV", month, year, seq),
      memberName: member.name,
      memberEmail: member.email,
      memberPhone: member.phone,
      planName: member.planName,
      planPrice: price,
      subscriptionType: member.subscriptionType,
      amount: defaultAmount(price, member.subscriptionType),
      periodMonth: month,
      periodYear: year,
      dueDate: addDays(day, 7),
      status: "paid" as const,
      receiptNumber: receiptNumber("KPAY", month, year, seq - 800),
      paidAt: day,
      conversionDate: day,
      expiredAt: addDays(day, months * 30),
      paymentProof: `bukti-transfer-konversi-${seq}.jpg`,
      createdAt: day,
      archivedAt: addDays(TODAY, -(2 + i * 6)),
    }
  })
}

let all: KonversiInvoice[] | null = null

/** Every conversion invoice of the mock year (paid, pending and archived). */
export function getKonversiInvoices(): KonversiInvoice[] {
  if (!all) {
    const list: KonversiInvoice[] = []
    for (let month = 1; month <= 12; month++) {
      const k = getFinanceSummary(month, MOCK_YEAR).konversi
      list.push(...build(month, MOCK_YEAR, { paid: k.realisasi, pending: k.estimasi }))
    }
    all = [...list, ...buildArchived()]
  }
  return all
}

/** Dashboard figures for one period: target (null while not set) and what the invoices add up to. */
export function konversiTarget(month: number, year: number): number | null {
  return getFinanceSummary(month, year).konversi.target
}

export type ReadyTrialMember = { id: string; name: string; email: string; referencePlan: PlanName; notes: string }

const READY_NOTES = ["Sudah minta invoice", "Menunggu konfirmasi tim", "Pilih paket tahunan", "", "", "Tanya soal potongan"]

/** Trial members flagged "Siap Konversi" that have no invoice yet. */
export function getReadyTrialMembers(): ReadyTrialMember[] {
  return Array.from({ length: 16 }, (_, i) => {
    const m = members[(POOL_SIZE - 1 - i * 5) % POOL_SIZE]
    return { id: `ready-${i + 1}`, name: m.name, email: m.email, referencePlan: m.planName, notes: READY_NOTES[i % READY_NOTES.length] }
  })
}
