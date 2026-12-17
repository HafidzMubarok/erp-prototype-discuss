/**
 * Mock data for the Sales screen (lead list of the sales funnel).
 *
 * The rows are generated deterministically (seeded, no `Math.random`, no `new Date()`), so the
 * server and the browser render the same list. Per-status totals match `lib/mock/dashboard.ts`:
 * all rows = `salesByPeriod.all`, rows whose status changed this month / this week =
 * `salesByPeriod["this-month"]` / `["this-week"]`.
 *
 * All phone numbers, notes and reasons are invented.
 */
import { salesByPeriod } from "@/lib/mock/dashboard"

export type LeadStatus = "new" | "qualified" | "edukasi" | "trial" | "followUp" | "deal" | "lost"
export type LeadSize = "micro" | "small" | "medium" | "large" | "enterprise"
export type LastAction = "fu1" | "fu2"
export type LostReason = "budget" | "features" | "competitor" | "notResponding" | "smallBusiness" | "other"

export type Option<K extends string = string> = { key: K; label: string }

/** Funnel order. The stage "Closing" of the source is shown as "Deal" (see docs/naming.md). */
export const LEAD_STATUSES: Option<LeadStatus>[] = [
  { key: "new", label: "New" },
  { key: "qualified", label: "Qualified" },
  { key: "edukasi", label: "Edukasi" },
  { key: "trial", label: "Trial" },
  { key: "followUp", label: "Follow Up" },
  { key: "deal", label: "Deal" },
  { key: "lost", label: "Lost" },
]

export const LEAD_SIZES: Option<LeadSize>[] = [
  { key: "micro", label: "Micro (<50 order/hari)" },
  { key: "small", label: "Small (50 - 350)" },
  { key: "medium", label: "Medium (350 - 1.000)" },
  { key: "large", label: "Large (1.000 - 5.000)" },
  { key: "enterprise", label: "Enterprise (>5.000)" },
]

export const LAST_ACTIONS: Option<LastAction>[] = [
  { key: "fu1", label: "FU 1" },
  { key: "fu2", label: "FU 2 (Lost)" },
]

export const LOST_REASONS: Option<LostReason>[] = [
  { key: "budget", label: "Harga" },
  { key: "features", label: "Fitur kurang" },
  { key: "competitor", label: "Sudah pakai tool lain" },
  { key: "notResponding", label: "Tidak respon" },
  { key: "smallBusiness", label: "Rata-rata masih sedikit" },
  { key: "other", label: "Lainnya" },
]

export type SalesLead = {
  id: string
  phone: string
  /** Calendar day, `YYYY-MM-DD`. */
  leadDate: string
  leadSize: LeadSize
  status: LeadStatus
  /** ISO instant of the last status change. */
  statusUpdatedAt: string
  /** Calendar day of the last follow-up, `YYYY-MM-DD`, or null. */
  lastFuAt: string | null
  lastAction: LastAction | null
  lostReason: LostReason | null
  notes: string
}

// ─── Deterministic generator ────────────────────────────────────────────────

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pad = (n: number) => String(n).padStart(2, "0")
const DAY_MS = 86_400_000
/** Midnight (Jakarta) of the mock "today", as a UTC-shifted day counter helper. */
const TODAY = Date.UTC(2026, 11, 17)

function dayString(ms: number) {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

const NOTE_POOL = [
  "Toko online di dua marketplace, sering salah kirim.",
  "Minta demo scan resi hari Sabtu.",
  "Masih bandingkan dengan tool lain, tanya paket Pro.",
  "Sudah dikirim daftar harga, menunggu persetujuan pemilik.",
  "Tim packing 4 orang, order puncak saat promo tanggal kembar.",
  "Butuh integrasi Marketplace A dulu.",
  "Pemilik jarang membalas, coba lagi minggu depan.",
  "Ikut webinar edukasi, antusias dengan fitur retur.",
  "Gudang di Bekasi, sebelumnya pakai spreadsheet.",
  "Tanya apakah bisa dipakai di dua laptop.",
]

const SIZE_WEIGHTS: [LeadSize, number][] = [
  ["micro", 38],
  ["small", 32],
  ["medium", 18],
  ["large", 9],
  ["enterprise", 3],
]

const PHONE_PREFIXES = ["0811", "0812", "0813", "0821", "0852", "0857", "0878", "0895"]

function buildLeads(): SalesLead[] {
  const rand = mulberry32(20261217)
  const pick = <T,>(items: readonly T[]) => items[Math.floor(rand() * items.length)]
  const pickWeighted = () => {
    let r = rand() * 100
    for (const [key, weight] of SIZE_WEIGHTS) {
      if ((r -= weight) < 0) return key
    }
    return "micro" as LeadSize
  }

  const all = salesByPeriod.all
  const month = salesByPeriod["this-month"]
  const week = salesByPeriod["this-week"]
  const leads: SalesLead[] = []
  const usedPhones = new Set<string>()

  for (const { key: status } of LEAD_STATUSES) {
    for (let i = 0; i < all[status]; i++) {
      // Status change: this week, earlier this month, or before.
      let daysAgo: number
      if (i < week[status]) daysAgo = Math.floor(rand() * 4) // 0..3 → 14–17 Des
      else if (i < month[status]) daysAgo = 4 + Math.floor(rand() * 9) // 4..12 → 5–13 Des
      else daysAgo = 17 + Math.floor(rand() * 260) // before December

      const hour = 8 + Math.floor(rand() * 10)
      const minute = Math.floor(rand() * 60)
      // The newest day only goes up to the mock clock (10.00).
      const safeHour = daysAgo === 0 ? Math.min(hour, 9) : hour
      const updatedDay = dayString(TODAY - daysAgo * DAY_MS)
      const statusUpdatedAt = `${updatedDay}T${pad(safeHour)}:${pad(minute)}:00+07:00`

      const leadAge = status === "new" ? Math.floor(rand() * 3) : Math.floor(rand() * 40)
      const leadDate = dayString(TODAY - (daysAgo + leadAge) * DAY_MS)

      const followedUp = status === "followUp" || status === "lost" || status === "deal" ? rand() < 0.85 : rand() < 0.2
      const lastFuAt = followedUp ? dayString(TODAY - Math.max(0, daysAgo - Math.floor(rand() * 3)) * DAY_MS) : null
      const lastAction: LastAction | null = status === "lost" ? "fu2" : followedUp ? "fu1" : null

      let phone = ""
      do {
        phone = `${pick(PHONE_PREFIXES)}-0${Math.floor(rand() * 900 + 100)}-${Math.floor(rand() * 9000 + 1000)}`
      } while (usedPhones.has(phone))
      usedPhones.add(phone)

      leads.push({
        id: `LD-${String(leads.length + 1).padStart(4, "0")}`,
        phone,
        leadDate,
        leadSize: pickWeighted(),
        status,
        statusUpdatedAt,
        lastFuAt,
        lastAction,
        lostReason: status === "lost" ? pick(LOST_REASONS).key : null,
        notes: rand() < 0.28 ? pick(NOTE_POOL) : "",
      })
    }
  }

  return leads.sort((a, b) => b.statusUpdatedAt.localeCompare(a.statusUpdatedAt))
}

export const salesLeads: SalesLead[] = buildLeads()

/** Period filter of "Status diupdate", measured against the mock clock (Kamis 17 Des 2026, week starts Monday). */
export const STATUS_UPDATED_PERIODS = [
  { key: "all", label: "Semua waktu", from: null },
  { key: "this-month", label: "Bulan ini", from: "2026-12-01" },
  { key: "this-week", label: "Minggu ini", from: "2026-12-14" },
] as const

export type StatusUpdatedPeriod = (typeof STATUS_UPDATED_PERIODS)[number]["key"]
