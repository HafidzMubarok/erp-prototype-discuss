/**
 * Mock data for the Trial screens (monitoring, archive, calendar).
 *
 * Generated deterministically (seeded, never `Math.random` / `new Date()`), so server and browser
 * render the same rows. The monitoring list has exactly `trialSummary.total` members and the
 * history-action counts of `lib/mock/dashboard.ts`; the archive holds older trials.
 *
 * Trial length is dynamic (it differs per member and can be extended), so it is never written
 * into UI copy. All names and emails are invented.
 */
import { TRIAL_WINDOW_DAYS, trialSummary } from "@/lib/mock/dashboard"
import { MOCK_NOW } from "@/lib/mock/clock"

export type TrialStatus = "active" | "inactive" | "expired"
export type HistoryActionKey = "resi-packing" | "alat-scanner" | "integrasi" | "siap-konversi" | "retensi"
export type PlanName = "Basic" | "Standar" | "Pro" | "Premium" | "Enterprise"
export type ReasonKey = "double" | "cancel" | "retur" | "selisih" | "gagal-kirim" | "tidak-jawab"

/** Order of the filter tabs; keys are the `?historyAction=` values of the Dashboard links. */
export const HISTORY_ACTIONS: { key: HistoryActionKey; label: string }[] = [
  { key: "resi-packing", label: "Jelaskan Resi Packing" },
  { key: "alat-scanner", label: "Alat Scanner" },
  { key: "integrasi", label: "Jelaskan Integrasi" },
  { key: "siap-konversi", label: "Siap Konversi" },
  { key: "retensi", label: "Retensi" },
]

export const PLAN_NAMES: PlanName[] = ["Basic", "Standar", "Pro", "Premium", "Enterprise"]

/** The five base reasons ("Semua" = all of them); "Tidak jawab" is exclusive. */
export const BASE_REASONS: { key: ReasonKey; label: string }[] = [
  { key: "double", label: "Double" },
  { key: "cancel", label: "Cancel" },
  { key: "retur", label: "Retur" },
  { key: "selisih", label: "Selisih" },
  { key: "gagal-kirim", label: "Gagal Kirim" },
]
export const NO_ANSWER_REASON: { key: ReasonKey; label: string } = { key: "tidak-jawab", label: "Tidak jawab" }

export type TrialMember = {
  id: string
  name: string
  email: string
  /** ISO instant of registration. */
  createdAt: string
  /** Calendar day the trial ends, `YYYY-MM-DD`. */
  expiredAt: string
  planName: PlanName
  reasons: ReasonKey[]
  /** Scans per day for the last {@link SCAN_DAYS} days, oldest first, today last. */
  scans: number[]
  /** Scans from before the {@link SCAN_DAYS}-day window (archive members), for the all-time total. */
  earlierScans: number
  /** Last day with a scan, `YYYY-MM-DD`, or null when the member never scanned. */
  lastScanDay: string | null
  historyAction: HistoryActionKey | null
  nextAction: HistoryActionKey | null
  notes: string
  /** Highlighted plan (star next to the name). */
  highlightedPlan: boolean
}

export const SCAN_DAYS = 30
export { TRIAL_WINDOW_DAYS }

// ─── Generator ───────────────────────────────────────────────────────────────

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
const TODAY = Date.UTC(2026, 11, 17)

function dayString(ms: number) {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

const SHOP_FIRST = [
  "Toko", "Kedai", "Griya", "Lapak", "Gudang", "Rumah", "Pusat", "Warung", "Butik", "Depot",
]
const SHOP_SECOND = [
  "Bunga Mekar", "Sinar Baru", "Maju Jaya", "Cahaya Utama", "Mawar Putih", "Kencana", "Nusa Indah", "Segar Sehat",
  "Mitra Tani", "Bintang Timur", "Rasa Nusantara", "Gemilang", "Harapan Kita", "Anugerah", "Sumber Rejeki", "Lestari",
  "Pelangi", "Berkah Abadi", "Citra Kita", "Duta Mode", "Fajar Digital", "Graha Elektronik", "Hijau Daun", "Indah Kosmetik",
  "Jaya Perkasa", "Kreasi Anak", "Langit Biru", "Mandiri Sport", "Nirwana", "Oasis Fashion",
]

const NOTE_POOL = [
  "Sudah coba scan resi, tanya cara cek resi dobel.",
  "Minta dijadwalkan sesi training dengan tim packing.",
  "Belum punya alat scanner, tanya rekomendasi.",
  "Integrasi Marketplace A belum tersambung, perlu dibantu.",
  "Aktif di hari kerja, sepi di akhir pekan.",
  "Tertarik paket Pro setelah trial selesai.",
  "Pemilik minta penawaran untuk 3 gudang.",
  "Order sedikit, masih ragu berlangganan.",
]

const PLAN_WEIGHTS: [PlanName, number][] = [
  ["Basic", 28],
  ["Standar", 34],
  ["Pro", 24],
  ["Premium", 10],
  ["Enterprise", 4],
]

type Built = { member: TrialMember }

function buildMembers(
  count: number,
  firstDaysAgo: number,
  lastDaysAgo: number,
  seed: number,
  idPrefix: string,
  histories: (HistoryActionKey | null)[],
  /** Every n-th member got a trial extension and is still running (0 = none). */
  extendedEvery = 0,
): TrialMember[] {
  const rand = mulberry32(seed)
  const pick = <T,>(items: readonly T[]) => items[Math.floor(rand() * items.length)]
  const pickPlan = () => {
    let r = rand() * 100
    for (const [key, weight] of PLAN_WEIGHTS) if ((r -= weight) < 0) return key
    return "Basic" as PlanName
  }
  const names = new Set<string>()
  const members: Built[] = []

  for (let i = 0; i < count; i++) {
    // Spread registrations from `firstDaysAgo` down to `lastDaysAgo`.
    const daysAgo = Math.round(firstDaysAgo - ((firstDaysAgo - lastDaysAgo) * i) / Math.max(1, count - 1) + (rand() - 0.5) * 1.2)
    const clamped = Math.min(firstDaysAgo, Math.max(lastDaysAgo, daysAgo))
    const created = TODAY - clamped * DAY_MS
    const hour = 8 + Math.floor(rand() * 11)
    const createdAt = `${dayString(created)}T${pad(hour)}:${pad(Math.floor(rand() * 60))}:00+07:00`

    let name = ""
    do {
      name = `${pick(SHOP_FIRST)} ${pick(SHOP_SECOND)}`
      if (names.has(name)) name = `${name} ${2 + Math.floor(rand() * 8)}`
    } while (names.has(name))
    names.add(name)
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, ".")

    // Trial length differs per member (and can be extended): 7 to 21 days.
    const length = pick([7, 7, 10, 14, 14, 14, 21])
    const extended = extendedEvery > 0 && i % extendedEvery === 0
    const expiredAt = extended ? dayString(TODAY + (3 + Math.floor(rand() * 28)) * DAY_MS) : dayString(created + length * DAY_MS)
    const planName = pickPlan()

    const intensity = rand() < 0.22 && !extended ? 0 : 6 + Math.floor(rand() * 90) // 0 = never scans
    const scans: number[] = []
    for (let d = SCAN_DAYS - 1; d >= 0; d--) {
      const dayMs = TODAY - d * DAY_MS
      const inTrial = dayMs >= created - (created % DAY_MS) && dayMs <= Date.parse(`${expiredAt}T00:00:00Z`)
      const stoppedEarly = intensity > 0 && rand() < 0.08
      scans.push(inTrial && intensity > 0 && !stoppedEarly ? Math.max(0, Math.round(intensity * (0.4 + rand() * 1.1))) : 0)
    }

    const reasonRoll = rand()
    const reasons: ReasonKey[] =
      reasonRoll < 0.18
        ? []
        : reasonRoll < 0.3
          ? ["tidak-jawab"]
          : reasonRoll < 0.5
            ? BASE_REASONS.map((r) => r.key)
            : BASE_REASONS.filter(() => rand() < 0.45).map((r) => r.key)

    members.push({
      member: {
        id: `${idPrefix}-${String(i + 1).padStart(3, "0")}`,
        name,
        email: `${slug}@mail-toko.example`,
        createdAt,
        expiredAt,
        planName,
        reasons: reasons.length === 0 && reasonRoll >= 0.18 ? ["double"] : reasons,
        scans,
        earlierScans: intensity > 0 && clamped >= SCAN_DAYS ? Math.round(intensity * Math.min(length, 14) * 0.8) : 0,
        lastScanDay: intensity === 0 ? null : expiredAt < dayString(TODAY) ? expiredAt : dayString(TODAY),
        historyAction: histories[i] ?? null,
        nextAction: histories[i] && rand() < 0.5 ? pick(HISTORY_ACTIONS).key : null,
        notes: rand() < 0.25 ? pick(NOTE_POOL) : "",
        highlightedPlan: planName === "Pro" || planName === "Premium",
      },
    })
  }
  // Newest registration first (as the source lists them).
  return members.map((m) => m.member).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** A deterministic shuffle of `items` (Fisher-Yates with the seeded generator). */
function shuffled<T>(items: T[], seed: number): T[] {
  const rand = mulberry32(seed)
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Monitoring: exactly trialSummary.total members, with the dashboard's per-action counts.
const monitoringHistories = shuffled(
  [
    ...trialSummary.historyActions.flatMap((a) => Array<HistoryActionKey | null>(a.count).fill(a.key as HistoryActionKey)),
    ...Array<HistoryActionKey | null>(trialSummary.noHistory).fill(null),
  ],
  11,
)

export const trialMembers: TrialMember[] = buildMembers(trialSummary.total, TRIAL_WINDOW_DAYS - 1, 0, 424242, "TR", monitoringHistories)

/** Trials registered before the monitoring window. */
const archiveHistories = shuffled(
  [
    ...Array<HistoryActionKey | null>(34).fill("resi-packing"),
    ...Array<HistoryActionKey | null>(21).fill("integrasi"),
    ...Array<HistoryActionKey | null>(26).fill("siap-konversi"),
    ...Array<HistoryActionKey | null>(18).fill("retensi"),
    ...Array<HistoryActionKey | null>(12).fill("alat-scanner"),
    ...Array<HistoryActionKey | null>(19).fill(null),
  ],
  23,
)
export const trialArchive: TrialMember[] = buildMembers(archiveHistories.length, 150, TRIAL_WINDOW_DAYS + 1, 777001, "AR", archiveHistories, 9)

// ─── Derived values ──────────────────────────────────────────────────────────

/** Calendar day (Jakarta) of an ISO instant. */
export function jakartaDay(iso: string): string {
  return new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" })
}

export const TODAY_KEY = jakartaDay(MOCK_NOW.toISOString())

/** Expired once the expiry day has passed; "inactive" = no scan in the last 3 days. */
export function trialStatus(member: TrialMember, expiredAt: string = member.expiredAt): TrialStatus {
  if (expiredAt < TODAY_KEY) return "expired"
  const recent = member.scans.slice(-3).reduce((sum, n) => sum + n, 0)
  return recent > 0 ? "active" : "inactive"
}

export const TRIAL_STATUS_LABEL: Record<TrialStatus, string> = {
  active: "Aktif",
  inactive: "Tidak aktif",
  expired: "Expired",
}

/** Day of the trial (1-based) at the mock clock. */
export function trialDay(member: TrialMember): number {
  const start = Date.parse(`${jakartaDay(member.createdAt)}T00:00:00Z`)
  return Math.round((Date.parse(`${TODAY_KEY}T00:00:00Z`) - start) / DAY_MS) + 1
}

/** All-time scan total (window + earlier). */
export function totalScan(member: TrialMember): number {
  return member.earlierScans + member.scans.reduce((sum, n) => sum + n, 0)
}

/** Whole days between a `YYYY-MM-DD` day and the mock today (0 = today). */
export function daysAgoFromToday(day: string): number {
  return Math.round((Date.parse(`${TODAY_KEY}T00:00:00Z`) - Date.parse(`${day}T00:00:00Z`)) / DAY_MS)
}

/** The day label of scan column `index` (0 = oldest), e.g. for the daily-scan headers. */
export function scanColumnDay(index: number, length = SCAN_DAYS): string {
  return dayString(TODAY - (length - 1 - index) * DAY_MS)
}
