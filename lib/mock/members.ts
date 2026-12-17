/**
 * Mock data for the CRM module (Member Baru, Member, detail, forms, calendar). Invented people and
 * shops only; dates are written against the fixed mock clock (`MOCK_NOW` = 17 Des 2026).
 *
 * The rows are generated from short hand-written lists with a small deterministic generator, so the
 * module stays readable and server and browser always produce the same members.
 */

/** Calendar day of the mock clock, `YYYY-MM-DD` (Jakarta time). */
export const MOCK_TODAY = "2026-12-17"

export type AppSource = "currentApp" | "legacyApp"
export type SubscriptionType = "BULANAN" | "TAHUNAN" | "TRIAL"
export type MemberStatus = "active" | "inactive" | "expired"
export type Marketplace = "marketplaceA" | "marketplaceB" | "marketplaceC"
export type PlanName = "Basic" | "Standar" | "Pro" | "Premium" | "Enterprise"

export const SOURCE_LABEL: Record<AppSource, string> = { currentApp: "Aplikasi Baru", legacyApp: "Aplikasi Lama" }
export const SUBSCRIPTION_LABEL: Record<SubscriptionType, string> = { BULANAN: "Bulanan", TAHUNAN: "Tahunan", TRIAL: "Trial" }
export const MARKETPLACE_LABEL: Record<Marketplace, string> = {
  marketplaceA: "Marketplace A",
  marketplaceB: "Marketplace B",
  marketplaceC: "Marketplace C",
}
export const PLAN_NAMES: PlanName[] = ["Basic", "Standar", "Pro", "Premium", "Enterprise"]
/** Pro and above get the star on member lists. */
export const HIGHLIGHTED_PLANS: PlanName[] = ["Pro", "Premium", "Enterprise"]

/** A member is inactive after this many days without a scan. */
export const INACTIVE_AFTER_DAYS = 3
/** Members count as "new" for this many days after registering. */
export const NEW_MEMBER_DAYS = 30

export const CHAT_OPTIONS = ["C1", "C2", "C3", "C4"] as const
export const DEVICE_OPTIONS = ["HP", "PC"] as const

export const SUBSCRIPTION_REASONS = [
  { key: "DOUBLE", label: "Double" },
  { key: "CANCEL", label: "Cancel" },
  { key: "RETUR", label: "Retur" },
  { key: "SELISIH", label: "Selisih" },
  { key: "FAILED_DELIVERY", label: "Gagal Kirim" },
] as const

export type Member = {
  /** Source id used in `?source_id=`. */
  id: string
  source: AppSource
  name: string
  email: string
  phone: string
  address: string
  plan: PlanName
  subscriptionType: SubscriptionType | null
  /** Registration day, `YYYY-MM-DD`. */
  createdAt: string
  /** Subscription end day, `YYYY-MM-DD`. */
  expiredAt: string
  /** Last scan day, or `null` when the member never scanned. */
  lastScan: string | null
  firstScanDate: string | null
  integrated: Marketplace[]
  subscriptionReason: string[]
  // CRM working notes (Member Baru)
  isTrained: boolean
  nextAction: string
  chat: string
  device: string
  conversionDate: string
  /** Scans per day for the last 30 days, oldest first (index 29 = today). */
  dailyScans: number[]
}

// ---------------------------------------------------------------------------------------------
// date helpers (pure, no `new Date()`)

/** Whole days between two `YYYY-MM-DD` days (`to - from`). */
export function dayDiff(from: string, to: string = MOCK_TODAY): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000)
}

/** `YYYY-MM-DD` shifted by `days` (negative = earlier). */
export function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10)
}

export function daysWithoutScan(lastScan: string | null): number | null {
  return lastScan ? dayDiff(lastScan) : null
}

export function memberStatus(expiredAt: string, lastScan: string | null): MemberStatus {
  if (expiredAt < MOCK_TODAY) return "expired"
  const days = daysWithoutScan(lastScan)
  return days !== null && days < INACTIVE_AFTER_DAYS ? "active" : "inactive"
}

export function statusOf(member: Pick<Member, "expiredAt" | "lastScan">): MemberStatus {
  return memberStatus(member.expiredAt, member.lastScan)
}

/** "Hari ini", "1 hari lalu", "5 hari lalu". */
export function formatDaysAgo(day: string): string {
  const days = dayDiff(day)
  return days <= 0 ? "Hari ini" : `${days} hari lalu`
}

/** "17 Des 2026" for a `YYYY-MM-DD` day. */
export function formatDay(day: string): string {
  return new Date(`${day}T12:00:00+07:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" })
}

// ---------------------------------------------------------------------------------------------
// generator

function lcg(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const FIRST = ["Rina", "Budi", "Sari", "Dedi", "Maya", "Agus", "Wulan", "Hendra", "Nia", "Fajar", "Lestari", "Yoga", "Putri", "Eko", "Dewi", "Rizki", "Anita", "Joko", "Citra", "Bayu", "Intan", "Taufik", "Mega", "Galih", "Ratna", "Iqbal", "Siska", "Andre", "Tika", "Wahyu"]
const LAST = ["Kartika", "Santoso", "Pratama", "Wijaya", "Lestari", "Hidayat", "Saputra", "Utami", "Nugroho", "Rahayu", "Permana", "Maulana", "Setiawan", "Anggraini", "Firmansyah"]
const SHOP_A = ["Toko", "Gerai", "Kedai", "Warung", "Rumah", "Pusat", "Griya", "Lapak"]
const SHOP_B = ["Sinar", "Maju", "Berkah", "Mandiri", "Cahaya", "Lestari", "Nusantara", "Prima", "Jaya", "Sentosa", "Makmur", "Harmoni"]
const SHOP_C = ["Fashion", "Elektronik", "Kosmetik", "Gadget", "Herbal", "Sepatu", "Perlengkapan Bayi", "Aksesoris", "Peralatan Dapur", "Buku", "Olahraga", "Otomotif"]
const CITIES = ["Bandung", "Surabaya", "Medan", "Semarang", "Makassar", "Yogyakarta", "Denpasar", "Palembang", "Malang", "Bekasi", "Depok", "Tangerang"]
const NEXT_ACTIONS = ["", "", "Tanya kendala scan", "Jadwalkan sesi training", "Kirim panduan integrasi", "Follow up perpanjangan", "Cek alat scanner"]

type Spec = {
  /** Days since registration. */
  age: number
  plan: PlanName
  type: SubscriptionType | null
  source?: AppSource
  /** Days since the last scan; `null` = never scanned. */
  idle: number | null
  /** Days from today until expiry (negative = already expired). */
  until: number
  integrated?: Marketplace[]
  trained?: boolean
}

const A = "marketplaceA" as const
const B = "marketplaceB" as const
const C = "marketplaceC" as const

// 58 members: 24 new paid members (age <= 30), 8 trial, 26 older members.
const SPECS: Spec[] = [
  // --- new paid members (Member Baru) ---
  { age: 2, plan: "Pro", type: "BULANAN", idle: 0, until: 28, integrated: [A], trained: false },
  { age: 3, plan: "Basic", type: "BULANAN", idle: 1, until: 27, trained: false },
  { age: 4, plan: "Premium", type: "TAHUNAN", idle: 0, until: 360, integrated: [A, B], trained: true },
  { age: 5, plan: "Standar", type: "BULANAN", idle: 4, until: 25, integrated: [B], trained: false },
  { age: 6, plan: "Basic", type: "BULANAN", idle: 0, until: 24, trained: true },
  { age: 7, plan: "Enterprise", type: "TAHUNAN", idle: 1, until: 358, integrated: [A, B, C], trained: true },
  { age: 8, plan: "Standar", type: "BULANAN", idle: 6, until: 22, trained: false },
  { age: 9, plan: "Pro", type: "BULANAN", idle: 0, until: 21, integrated: [A], trained: true },
  { age: 10, plan: "Basic", type: "BULANAN", idle: null, until: 20, trained: false },
  { age: 11, plan: "Standar", type: "TAHUNAN", idle: 2, until: 354, integrated: [C], trained: true },
  { age: 12, plan: "Basic", type: "BULANAN", idle: 9, until: 18, trained: false },
  { age: 13, plan: "Pro", type: "BULANAN", idle: 1, until: 17, integrated: [A, C], trained: true },
  { age: 14, plan: "Standar", type: "BULANAN", idle: 0, until: 16, integrated: [B], trained: true },
  { age: 15, plan: "Basic", type: "BULANAN", idle: 5, until: 15, trained: false },
  { age: 16, plan: "Premium", type: "BULANAN", idle: 0, until: 14, integrated: [A], trained: true },
  { age: 18, plan: "Basic", type: null, idle: 3, until: 12, trained: false },
  { age: 19, plan: "Standar", type: "BULANAN", idle: 1, until: 11, trained: true },
  { age: 21, plan: "Pro", type: "BULANAN", idle: 12, until: 9, integrated: [B], trained: false },
  { age: 22, plan: "Basic", type: "BULANAN", idle: 0, until: 8, trained: true },
  { age: 24, plan: "Standar", type: "BULANAN", idle: 2, until: 6, integrated: [A], trained: true },
  { age: 25, plan: "Basic", type: "BULANAN", idle: 7, until: 5, trained: false },
  { age: 27, plan: "Pro", type: "BULANAN", idle: 0, until: 3, integrated: [A, B], trained: true },
  { age: 28, plan: "Basic", type: "BULANAN", idle: 1, until: 2, trained: false },
  { age: 29, plan: "Standar", type: "BULANAN", idle: 4, until: 1, integrated: [C], trained: false },
  // --- trial members ---
  { age: 1, plan: "Standar", type: "TRIAL", idle: null, until: 6 },
  { age: 3, plan: "Pro", type: "TRIAL", idle: 0, until: 4, integrated: [A] },
  { age: 4, plan: "Basic", type: "TRIAL", idle: 3, until: 3 },
  { age: 5, plan: "Premium", type: "TRIAL", idle: 0, until: 2, integrated: [A, B] },
  { age: 6, plan: "Basic", type: "TRIAL", idle: null, until: 1 },
  { age: 8, plan: "Standar", type: "TRIAL", idle: 2, until: 5 },
  { age: 10, plan: "Pro", type: "TRIAL", idle: 6, until: 4, integrated: [B] },
  { age: 12, plan: "Basic", type: "TRIAL", idle: null, until: 3 },
  // --- older members (Aplikasi Baru) ---
  { age: 45, plan: "Pro", type: "BULANAN", idle: 0, until: 14, integrated: [A, B] },
  { age: 52, plan: "Standar", type: "BULANAN", idle: 1, until: 9, integrated: [A] },
  { age: 60, plan: "Basic", type: "BULANAN", idle: 5, until: 4 },
  { age: 75, plan: "Premium", type: "TAHUNAN", idle: 0, until: 230, integrated: [A, B, C] },
  { age: 90, plan: "Enterprise", type: "TAHUNAN", idle: 0, until: 190, integrated: [A, B] },
  { age: 100, plan: "Standar", type: "BULANAN", idle: 8, until: 7, integrated: [C] },
  { age: 120, plan: "Basic", type: "BULANAN", idle: 0, until: 11 },
  { age: 140, plan: "Pro", type: "TAHUNAN", idle: 1, until: 120, integrated: [A] },
  { age: 160, plan: "Basic", type: "BULANAN", idle: 20, until: -3 },
  { age: 180, plan: "Standar", type: "BULANAN", idle: 33, until: -8, integrated: [B] },
  { age: 200, plan: "Pro", type: "BULANAN", idle: 0, until: 19, integrated: [A, C] },
  { age: 230, plan: "Basic", type: "BULANAN", idle: 2, until: 23 },
  { age: 260, plan: "Premium", type: "TAHUNAN", idle: 0, until: 80, integrated: [A, B] },
  { age: 300, plan: "Standar", type: "BULANAN", idle: 45, until: -15 },
  { age: 340, plan: "Basic", type: "BULANAN", idle: 70, until: -30 },
  // --- older members (Aplikasi Lama) ---
  { age: 400, plan: "Basic", type: "BULANAN", source: "legacyApp", idle: 1, until: 10 },
  { age: 420, plan: "Standar", type: "TAHUNAN", source: "legacyApp", idle: 0, until: 60 },
  { age: 450, plan: "Basic", type: "BULANAN", source: "legacyApp", idle: 6, until: 6 },
  { age: 480, plan: "Pro", type: "BULANAN", source: "legacyApp", idle: 0, until: 13 },
  { age: 520, plan: "Basic", type: "BULANAN", source: "legacyApp", idle: 30, until: -12 },
  { age: 560, plan: "Standar", type: "BULANAN", source: "legacyApp", idle: 2, until: 16 },
  { age: 600, plan: "Basic", type: "TAHUNAN", source: "legacyApp", idle: 3, until: 44 },
  { age: 650, plan: "Premium", type: "TAHUNAN", source: "legacyApp", idle: 0, until: 96 },
  { age: 700, plan: "Basic", type: "BULANAN", source: "legacyApp", idle: 90, until: -45 },
  { age: 760, plan: "Standar", type: "BULANAN", source: "legacyApp", idle: 4, until: 26 },
  { age: 800, plan: "Basic", type: null, source: "legacyApp", idle: 12, until: 2 },
]

function buildMembers(): Member[] {
  const rnd = lcg(20261217)
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rnd() * list.length)]
  return SPECS.map((spec, index) => {
    const first = FIRST[index % FIRST.length]
    const last = LAST[(index * 7 + 3) % LAST.length]
    const shop = `${SHOP_A[index % SHOP_A.length]} ${SHOP_B[(index * 5) % SHOP_B.length]} ${SHOP_C[(index * 3) % SHOP_C.length]}`
    const createdAt = addDays(MOCK_TODAY, -spec.age)
    const lastScan = spec.idle === null ? null : addDays(MOCK_TODAY, -spec.idle)
    const expiredAt = addDays(MOCK_TODAY, spec.until)
    const dailyScans = Array.from({ length: 30 }, (_, i) => {
      const day = addDays(MOCK_TODAY, i - 29)
      if (lastScan === null || day > lastScan || day < createdAt) return 0
      return rnd() < 0.18 ? 0 : Math.round(20 + rnd() * 160 * (spec.plan === "Basic" ? 0.5 : 1))
    })
    const firstScanIndex = dailyScans.findIndex((n) => n > 0)
    const reasonCount = Math.floor(rnd() * 3)
    return {
      id: `M-${String(1001 + index)}`,
      source: spec.source ?? "currentApp",
      name: shop,
      email: `${first}.${last}`.toLowerCase() + `@toko-contoh.example`,
      phone: `0812${String(10000000 + Math.floor(rnd() * 89999999))}`,
      address: `Jl. ${pick(SHOP_B)} No. ${1 + Math.floor(rnd() * 90)}, ${pick(CITIES)}`,
      plan: spec.plan,
      subscriptionType: spec.type,
      createdAt,
      expiredAt,
      lastScan,
      firstScanDate: lastScan === null ? null : firstScanIndex >= 0 ? addDays(MOCK_TODAY, firstScanIndex - 29) : lastScan,
      integrated: spec.integrated ?? [],
      subscriptionReason: SUBSCRIPTION_REASONS.slice(0, reasonCount).map((r) => r.key),
      isTrained: spec.trained ?? false,
      nextAction: pick(NEXT_ACTIONS),
      chat: spec.age <= NEW_MEMBER_DAYS && rnd() < 0.7 ? pick(CHAT_OPTIONS) : "",
      device: spec.age <= NEW_MEMBER_DAYS && rnd() < 0.8 ? pick(DEVICE_OPTIONS) : "",
      conversionDate: spec.age <= NEW_MEMBER_DAYS && spec.type !== "TRIAL" ? addDays(createdAt, 1 + Math.floor(rnd() * 3)) : "",
      dailyScans,
    }
  })
}

export const members: Member[] = buildMembers()

export function findMember(id: string | null | undefined): Member | undefined {
  return id ? members.find((m) => m.id === id) : undefined
}

export function isNewMember(member: Member): boolean {
  return member.subscriptionType !== "TRIAL" && dayDiff(member.createdAt) <= NEW_MEMBER_DAYS
}

export function isTrialMember(member: Member): boolean {
  return member.subscriptionType === "TRIAL"
}

export function isHighlightedPlan(plan: string): boolean {
  return (HIGHLIGHTED_PLANS as string[]).includes(plan)
}

// ---------------------------------------------------------------------------------------------
// scan activity (member detail)

export type ScanGranularity = "day" | "week" | "month"

export type ScanBucket = {
  key: string
  label: string
  start: string
  end: string
  scan: number
  expandable: boolean
}

export type ScanActivity = {
  days: number
  granularity: ScanGranularity
  totalScans: number
  doubleScans: number
  activeDays: number
  avgPerActiveDay: number | null
  avgMonthlyScans: number
  isForecastEstimate: boolean
  buckets: ScanBucket[]
}

function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Deterministic scan count of a member on one day (0 outside its active period). */
export function scanCountOn(member: Member, day: string): number {
  if (member.lastScan === null || day > member.lastScan || day < (member.firstScanDate ?? member.createdAt)) return 0
  const h = hash(`${member.id}:${day}`)
  if (h % 100 < 14) return 0
  const base = member.plan === "Basic" ? 35 : member.plan === "Standar" ? 70 : 120
  return Math.round(base * (0.4 + (h % 1000) / 800))
}

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
const dayLabel = (day: string) => `${Number(day.slice(8))} ${MONTH_SHORT[Number(day.slice(5, 7)) - 1]} ${day.slice(0, 4)}`

export function autoGranularity(days: number): ScanGranularity {
  return days <= 31 ? "day" : days <= 120 ? "week" : "month"
}

/** Scan buckets of one member over an inclusive day range (`start`..`end`). */
export function buildScanActivity(member: Member, start: string, end: string, granularity: ScanGranularity | "auto"): ScanActivity {
  const days = dayDiff(start, end) + 1
  const level = granularity === "auto" ? autoGranularity(days) : granularity
  const perDay: { day: string; count: number }[] = []
  for (let i = 0; i < days; i++) {
    const day = addDays(start, i)
    perDay.push({ day, count: scanCountOn(member, day) })
  }

  const groups = new Map<string, { start: string; end: string; scan: number }>()
  for (const { day, count } of perDay) {
    let key = day
    if (level === "month") key = day.slice(0, 7)
    if (level === "week") {
      // ISO-style week start (Monday)
      const weekday = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7
      key = addDays(day, -weekday)
    }
    const group = groups.get(key)
    if (group) {
      group.end = day
      group.scan += count
    } else groups.set(key, { start: day, end: day, scan: count })
  }

  const buckets: ScanBucket[] = [...groups.entries()].map(([key, g]) => ({
    key,
    start: g.start,
    end: g.end,
    scan: g.scan,
    expandable: level !== "day",
    label: level === "day" ? dayLabel(g.start) : g.start === g.end ? dayLabel(g.start) : `${dayLabel(g.start)} – ${dayLabel(g.end)}`,
  }))

  const totalScans = perDay.reduce((sum, d) => sum + d.count, 0)
  const activeDays = perDay.filter((d) => d.count > 0).length
  return {
    days,
    granularity: level,
    totalScans,
    doubleScans: Math.round(totalScans * 0.012),
    activeDays,
    avgPerActiveDay: activeDays ? Math.round(totalScans / activeDays) : null,
    avgMonthlyScans: Math.round((totalScans / days) * 30),
    isForecastEstimate: days < 14,
    buckets,
  }
}

// ---------------------------------------------------------------------------------------------
// shop integrations (member detail)

export type ShopIntegrationStatus = "active" | "expiring" | "expired"

export type ShopIntegration = {
  id: string
  marketplace: Marketplace
  shop: string
  status: ShopIntegrationStatus
  expiredAt: string
  lastSync: string
}

export function shopIntegrationsOf(member: Member): ShopIntegration[] {
  return member.integrated.map((marketplace, index) => {
    const offset = (hash(`${member.id}:${marketplace}`) % 40) - 8
    const expiredAt = addDays(MOCK_TODAY, offset)
    const status: ShopIntegrationStatus = offset < 0 ? "expired" : offset <= 7 ? "expiring" : "active"
    return {
      id: `${member.id}-${marketplace}`,
      marketplace,
      shop: `${member.name} ${index === 0 ? "Official" : "Store"}`,
      status,
      expiredAt,
      lastSync: status === "expired" ? addDays(MOCK_TODAY, offset - 1) : MOCK_TODAY,
    }
  })
}

// ---------------------------------------------------------------------------------------------
// form: plans and invoices

export const PLAN_OPTIONS: Record<AppSource, { id: string; name: PlanName }[]> = {
  currentApp: PLAN_NAMES.map((name) => ({ id: name.toLowerCase(), name })),
  legacyApp: (["Basic", "Standar", "Pro", "Premium"] as PlanName[]).map((name) => ({ id: name.toLowerCase(), name })),
}

export type LinkedInvoice = { id: string; number: string; period: string; dueDate: string }

/** Unpaid invoices of the current month offered when a member's expiry day changes. */
export function linkedInvoicesOf(member: Member): LinkedInvoice[] {
  return [
    { id: `${member.id}-inv-1`, number: `INV-2612-${member.id.slice(2)}`, period: "Desember 2026", dueDate: addDays(MOCK_TODAY, 5) },
    { id: `${member.id}-inv-2`, number: `INV-2612-${member.id.slice(2)}-B`, period: "Desember 2026 (tambahan)", dueDate: addDays(MOCK_TODAY, 9) },
  ]
}

// ---------------------------------------------------------------------------------------------
// summary (used by filter counts)

export function countBy<T>(rows: T[], key: (row: T) => string): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const row of rows) {
    const k = key(row)
    counts[k] = (counts[k] ?? 0) + 1
  }
  return counts
}
