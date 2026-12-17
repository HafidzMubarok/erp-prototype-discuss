/**
 * Indonesian formatting helpers for every screen. Use these instead of calling `toLocaleString`
 * inline, so numbers, money and dates look the same across the prototype.
 */
import { MOCK_NOW } from "@/lib/mock/clock"

const numberFormat = new Intl.NumberFormat("id-ID")
const rupiahFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
})

export const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const

/** 12500 → "12.500" */
export function formatNumber(value: number): string {
  return numberFormat.format(value)
}

/** 1250000 → "Rp 1.250.000" (non-breaking space normalised to a normal space). */
export function formatRupiah(value: number): string {
  return rupiahFormat.format(value).replace(/ /g, " ")
}

/** Like {@link formatRupiah}, but `null` (figure not set yet) becomes "-". */
export function formatRupiahOrDash(value: number | null | undefined): string {
  return value == null ? "-" : formatRupiah(value)
}

/** 0.1234 → "12,3%" */
export function formatPercent(ratio: number, fractionDigits = 1): string {
  return `${(ratio * 100).toLocaleString("id-ID", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}%`
}

const toDate = (value: Date | string) => (typeof value === "string" ? new Date(value) : value)

/** "2026-12-17" → "17 Des 2026" */
export function formatDate(value: Date | string): string {
  return toDate(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" })
}

/** "2026-12-17T09:30:00+07:00" → "17 Des 2026, 09.30" */
export function formatDateTime(value: Date | string): string {
  return toDate(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  })
}

/**
 * "5 menit lalu", "2 jam lalu", "3 hari lalu". Measured against the mock clock by default, so the
 * server and browser render the same text (no hydration mismatch) and screenshots stay stable.
 */
export function formatRelativeTime(value: Date | string, now: Date = MOCK_NOW): string {
  const minutes = Math.round((now.getTime() - toDate(value).getTime()) / 60000)
  if (minutes < 1) return "baru saja"
  if (minutes < 60) return `${minutes} menit lalu`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} hari lalu`
  return formatDate(value)
}
