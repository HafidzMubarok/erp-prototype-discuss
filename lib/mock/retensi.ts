/**
 * Mock data for Retensi (members at risk of leaving): paid members who stopped scanning, and trial
 * members who never scanned or stopped. Derived from `members.ts` so names and plans stay consistent.
 */
import { addDays, dayDiff, isTrialMember, MOCK_TODAY, members, memberStatus, type AppSource, type Member, type SubscriptionType } from "@/lib/mock/members"

/** A paid member joins the list after this many days without a scan. */
export const RETENSI_AFTER_DAYS_WITHOUT_SCAN = 2
/** A paid member leaves the list when the last scan is older than this many days. */
export const RETENSI_WINDOW_DAYS = 14
/** A trial member without any scan joins the list from this trial day on. */
export const TRIAL_RETENSI_MIN_DAY_WITHOUT_ANY_SCAN = 2
export const TRIAL_WINDOW_DAYS = 30

export type HistoryAction = { key: string; label: string; color: string }

/** Same keys as the Trial list filter (`?historyAction=`), labels masked per `docs/naming.md`. */
export const HISTORY_ACTIONS: HistoryAction[] = [
  { key: "resi-packing", label: "Jelaskan Resi Packing", color: "#8B5CF6" },
  { key: "alat-scanner", label: "Alat Scanner", color: "#F59E0B" },
  { key: "integrasi", label: "Jelaskan Integrasi", color: "#14B8A6" },
  { key: "siap-konversi", label: "Siap Konversi", color: "#22C55E" },
  { key: "retensi", label: "Retensi", color: "#EF4444" },
]

export type RetensiFields = { historyAction: string; nextAction: string; notes: string }

export type RetensiMember = {
  id: string
  source: AppSource
  name: string
  email: string
  plan: string
  subscriptionType: SubscriptionType | null
  lastScan: string
  expiredAt: string
  status: "active" | "inactive"
} & RetensiFields

export type TrialRetensiMember = {
  id: string
  name: string
  email: string
  plan: string
  /** Trial day (registration day = day 1). */
  trialDay: number
  lastScan: string | null
  expiredAt: string
  reason: "NEVER_SCANNED" | "STOPPED"
} & RetensiFields

const NOTES = ["", "", "Sudah dihubungi lewat chat, belum dibalas", "Minta dijadwalkan ulang sesi training", "Kendala di alat scanner", "Toko sedang libur"]
const ACTION_KEYS = ["", ...HISTORY_ACTIONS.map((a) => a.key)]

const seeded = (member: Member, offset: number) => {
  const n = Number(member.id.slice(2)) + offset
  return n * 7919
}

function fields(member: Member): RetensiFields {
  return {
    historyAction: ACTION_KEYS[seeded(member, 1) % ACTION_KEYS.length],
    nextAction: ACTION_KEYS[seeded(member, 2) % ACTION_KEYS.length],
    notes: NOTES[seeded(member, 3) % NOTES.length],
  }
}

/** First and last day of the scan window shown on the "Member Aktif" tab. */
export const retensiWindow = {
  from: addDays(MOCK_TODAY, -RETENSI_WINDOW_DAYS),
  to: addDays(MOCK_TODAY, -RETENSI_AFTER_DAYS_WITHOUT_SCAN),
}

export const retensiActiveMembers: RetensiMember[] = members
  .filter((m) => !isTrialMember(m) && m.lastScan !== null && m.lastScan >= retensiWindow.from && m.lastScan <= retensiWindow.to && memberStatus(m.expiredAt, m.lastScan) !== "expired")
  .map((m) => ({
    id: m.id,
    source: m.source,
    name: m.name,
    email: m.email,
    plan: m.plan,
    subscriptionType: m.subscriptionType,
    lastScan: m.lastScan as string,
    expiredAt: m.expiredAt,
    status: memberStatus(m.expiredAt, m.lastScan) === "active" ? ("active" as const) : ("inactive" as const),
    ...fields(m),
  }))

export const retensiTrialMembers: TrialRetensiMember[] = members
  .filter((m) => isTrialMember(m) && m.expiredAt >= MOCK_TODAY && dayDiff(m.createdAt) <= TRIAL_WINDOW_DAYS)
  .flatMap((m) => {
    const trialDay = dayDiff(m.createdAt) + 1
    const idle = m.lastScan ? dayDiff(m.lastScan) : null
    const neverScanned = m.lastScan === null && trialDay >= TRIAL_RETENSI_MIN_DAY_WITHOUT_ANY_SCAN
    const stopped = idle !== null && idle >= RETENSI_AFTER_DAYS_WITHOUT_SCAN
    if (!neverScanned && !stopped) return []
    return [
      {
        id: m.id,
        name: m.name,
        email: m.email,
        plan: m.plan,
        trialDay,
        lastScan: m.lastScan,
        expiredAt: m.expiredAt,
        reason: neverScanned ? ("NEVER_SCANNED" as const) : ("STOPPED" as const),
        ...fields(m),
      },
    ]
  })
