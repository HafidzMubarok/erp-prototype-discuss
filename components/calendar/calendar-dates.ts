import { MONTHS_ID } from "@/lib/format"
import { MOCK_NOW } from "@/lib/mock/clock"

/**
 * Day arithmetic of the shared calendar. Days are `YYYY-MM-DD` strings (the same keys the mock
 * data uses) and are computed in UTC, so the server and the browser agree on every cell.
 */

const DAY_MS = 86_400_000

/** The views a calendar can show: the month grid or one week row. */
export type CalendarView = "month" | "week"

/** Weekday labels, Monday first (the calendar's weeks start on Monday). */
export const WEEKDAYS_ID = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"] as const

const jakartaDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" })

/** The mock "today" (`MOCK_NOW` in Jakarta) as `YYYY-MM-DD`. */
export const CALENDAR_TODAY = jakartaDay.format(MOCK_NOW)

const toMs = (day: string) => Date.parse(`${day}T00:00:00Z`)
const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10)

/** Moves a day by whole days (negative for earlier). */
export function addCalendarDays(day: string, delta: number): string {
  return fromMs(toMs(day) + delta * DAY_MS)
}

/** Monday of the week the day falls in. */
export function weekStartOf(day: string): string {
  const weekday = (new Date(toMs(day)).getUTCDay() + 6) % 7
  return addCalendarDays(day, -weekday)
}

/** First day of the day's month. */
export function monthStartOf(day: string): string {
  return `${day.slice(0, 7)}-01`
}

/** First day of the month `delta` months away from the day's month. */
export function shiftCalendarMonth(day: string, delta: number): string {
  const index = Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7)) - 1 + delta
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}-01`
}

/** One day of the visible range. */
export type CalendarCell = {
  /** `YYYY-MM-DD`. */
  day: string
  /** Day of the month (1–31). */
  date: number
  /** False for the leading / trailing days of the neighbouring months in the month grid. */
  inMonth: boolean
}

/** What a calendar shows for an anchor day and a view. */
export type CalendarRange = {
  view: CalendarView
  /** The day the range was built from (any day inside it). */
  anchor: string
  /** First and last visible day (inclusive). */
  start: string
  end: string
  /** `YYYY-MM` of the anchor's month; the month view counts only its days. */
  month: string
  cells: CalendarCell[]
  /** "Desember 2026" for a month, "14 – 20 Des 2026" for a week. */
  title: string
}

const shortMonth = (day: string) => MONTHS_ID[Number(day.slice(5, 7)) - 1].slice(0, 3)
const longMonth = (day: string) => MONTHS_ID[Number(day.slice(5, 7)) - 1]

/** Title of a week: "14 – 20 Des 2026", "29 Des 2026 – 4 Jan 2027", "30 Nov – 6 Des 2026". */
function weekTitle(start: string, end: string): string {
  const d = (day: string) => Number(day.slice(8))
  const y = (day: string) => day.slice(0, 4)
  if (y(start) !== y(end)) return `${d(start)} ${shortMonth(start)} ${y(start)} – ${d(end)} ${shortMonth(end)} ${y(end)}`
  if (start.slice(0, 7) !== end.slice(0, 7)) return `${d(start)} ${shortMonth(start)} – ${d(end)} ${shortMonth(end)} ${y(end)}`
  return `${d(start)} – ${d(end)} ${shortMonth(end)} ${y(end)}`
}

/**
 * Builds the visible range: the full weeks (Monday to Sunday) covering the anchor's month, or the
 * one week the anchor falls in.
 */
export function calendarRange(anchor: string, view: CalendarView): CalendarRange {
  const month = anchor.slice(0, 7)
  const start = weekStartOf(view === "week" ? anchor : monthStartOf(anchor))
  const end =
    view === "week" ? addCalendarDays(start, 6) : addCalendarDays(weekStartOf(addCalendarDays(shiftCalendarMonth(anchor, 1), -1)), 6)
  const cells: CalendarCell[] = []
  for (let day = start; day <= end; day = addCalendarDays(day, 1)) {
    cells.push({ day, date: Number(day.slice(8)), inMonth: view === "week" || day.startsWith(month) })
  }
  const title = view === "week" ? weekTitle(start, end) : `${longMonth(anchor)} ${anchor.slice(0, 4)}`
  return { view, anchor, start, end, month, cells, title }
}

/** Accessible name of a day: "Kamis, 17 Desember 2026". */
export function calendarDayLabel(day: string): string {
  const weekday = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"][(new Date(toMs(day)).getUTCDay() + 6) % 7]
  return `${weekday}, ${Number(day.slice(8))} ${longMonth(day)} ${day.slice(0, 4)}`
}
