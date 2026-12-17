"use client"

import { useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"
import {
  addCalendarDays,
  CALENDAR_TODAY,
  calendarDayLabel,
  calendarRange,
  shiftCalendarMonth,
  WEEKDAYS_ID,
  type CalendarRange,
  type CalendarView,
} from "./calendar-dates"
import { CalendarToolbar } from "./calendar-toolbar"

export { CALENDAR_TODAY, calendarRange, type CalendarRange, type CalendarView } from "./calendar-dates"

/** What a custom event renderer gets besides the item: the view, so a month cell and the week row can differ. */
export type CalendarEventContext = {
  view: CalendarView
  /** The day the event sits on, `YYYY-MM-DD`. */
  day: string
}

export type MonthCalendarProps<T extends { id: string }> = {
  /** Events per `YYYY-MM-DD` day, in the order they are listed in a cell. */
  eventsByDay: Map<string, T[]>
  /** The event label. Month cells are narrow (one line); the week row has room for full names. */
  renderEvent: (item: T, context: CalendarEventContext) => ReactNode
  /** Tooltip of an event label. */
  eventTitle?: (item: T) => string
  /** Adds the "Bulan / Minggu" switch to the toolbar. Month only when omitted. */
  viewSwitch?: boolean
  /** View shown first: the month grid (default) or the week row. */
  initialView?: CalendarView
  /** Called when the "Bulan / Minggu" switch changes the view, e.g. to give the week row more width. */
  onViewChange?: (view: CalendarView) => void
  /** Shown day (any day of the month or week), controlled. Leave out to let the calendar keep it, starting at today. */
  date?: string
  /** Called on prev / next / "Hari ini" with the new anchor day and range. Needed with `date`. */
  onDateChange?: (date: string, range: CalendarRange) => void
  /** Shows the toolbar (default). Off when the page navigates with its own control. */
  toolbar?: boolean
  /** Day drawn as selected. */
  selectedDay?: string | null
  onDayClick?: (day: string) => void
  /** Click on an event label; selects its day (`onDayClick`) when omitted. */
  onEventClick?: (item: T, day: string) => void
  /** Turns on drag and drop of labels to another day (mouse only; on touch the page's own edit does the same). */
  onMoveEvent?: (id: string, day: string) => void
  /** Which labels can be dragged; all of them when omitted. */
  canMoveEvent?: (item: T) => boolean
  /** Labels a month cell shows before "+N lagi". */
  maxEvents?: number
  /** Count in a day's accessible name, e.g. `3 invoice`. */
  countLabel?: (count: number) => string
  /**
   * Days of the neighbouring months in the month grid: shown muted with their events (default, like
   * the source), or blank and inert for screens whose data covers the shown month only.
   */
  outsideDays?: "show" | "blank"
  /** Per-day count badge: on a phone only (default; chips carry it from `sm`) or at every width. */
  dayCount?: "phone" | "always"
  /** Heading level of the toolbar title, to fit the page's outline. */
  titleAs?: "h2" | "h3"
}

const DRAG_TYPE = "text/plain"

/**
 * The plain event label: a muted chip with a left rule. One truncated line in a month cell; with
 * `wrap` (the week row) the text wraps so full names stay readable.
 */
export function CalendarChip({ children, className, wrap = false }: { children: ReactNode; className?: string; wrap?: boolean }) {
  return (
    <span
      className={cn(
        "block rounded border-l-2 border-l-foreground/40 bg-muted px-1 py-0.5 text-[11px] leading-tight text-foreground",
        // <html lang="id"> lets hyphens-auto split long Indonesian words; wrap-break-word is the last resort.
        wrap ? "hyphens-auto wrap-break-word" : "truncate",
        className,
      )}
    >
      {children}
    </span>
  )
}

/**
 * The prototype's one calendar (Billing, Member, Trial and the Organik content calendar). Weeks
 * start on Monday and "today" is the mock clock's day. The month grid shows each day's events as
 * one-line labels from `sm` up and as a count on a phone (a 7-column grid has no room for text at
 * 360 px). With `viewSwitch` the toolbar also offers a week row: one row of seven days with every
 * event of the day listed; on a phone the seven days stack into a list so the labels stay readable.
 * Prev / next move by a month in the month grid and by a week in the week row. No calendar library:
 * a CSS grid in the preset's tokens.
 */
export function MonthCalendar<T extends { id: string }>({
  eventsByDay,
  renderEvent,
  eventTitle,
  viewSwitch = false,
  initialView = "month",
  onViewChange,
  date,
  onDateChange,
  toolbar = true,
  selectedDay = null,
  onDayClick,
  onEventClick,
  onMoveEvent,
  canMoveEvent,
  maxEvents = 3,
  countLabel = (count) => `${count} item`,
  outsideDays = "show",
  dayCount = "phone",
  titleAs = "h3",
}: MonthCalendarProps<T>) {
  const [innerDate, setInnerDate] = useState(CALENDAR_TODAY)
  const [view, setView] = useState<CalendarView>(viewSwitch ? initialView : "month")
  const [dragOver, setDragOver] = useState<string | null>(null)
  const anchor = date ?? innerDate
  const range = calendarRange(anchor, view)

  function navigate(next: string) {
    if (date === undefined) setInnerDate(next)
    onDateChange?.(next, calendarRange(next, view))
  }

  const step = (delta: number) => navigate(view === "week" ? addCalendarDays(anchor, delta * 7) : shiftCalendarMonth(anchor, delta))
  const movable = (item: T) => Boolean(onMoveEvent) && (canMoveEvent?.(item) ?? true)

  function dropProps(day: string) {
    if (!onMoveEvent) return {}
    return {
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault()
        setDragOver(day)
      },
      onDragLeave: () => setDragOver((current) => (current === day ? null : current)),
      onDrop: (e: React.DragEvent) => {
        e.preventDefault()
        setDragOver(null)
        const id = e.dataTransfer.getData(DRAG_TYPE)
        if (id) onMoveEvent(id, day)
      },
    }
  }

  function dayProps(day: string, count: number) {
    return {
      role: onDayClick ? "button" : undefined,
      tabIndex: onDayClick ? 0 : undefined,
      "aria-label": `${calendarDayLabel(day)}, ${countLabel(count)}`,
      "aria-pressed": onDayClick ? selectedDay === day : undefined,
      onClick: () => onDayClick?.(day),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (onDayClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault()
          onDayClick(day)
        }
      },
      ...dropProps(day),
    }
  }

  function eventLabel(item: T, day: string, className?: string) {
    const draggable = movable(item)
    return (
      <span
        key={item.id}
        draggable={draggable}
        onDragStart={draggable ? (e) => e.dataTransfer.setData(DRAG_TYPE, item.id) : undefined}
        onClick={(e) => {
          e.stopPropagation()
          if (onEventClick) onEventClick(item, day)
          else onDayClick?.(day)
        }}
        title={eventTitle?.(item)}
        className={cn("block min-w-0", draggable && "cursor-grab active:cursor-grabbing", className)}
      >
        {renderEvent(item, { view, day })}
      </span>
    )
  }

  const dayNumber = (day: string, date: number) => (
    <span
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs tabular-nums",
        day === CALENDAR_TODAY && "bg-primary font-semibold text-primary-foreground",
      )}
    >
      {date}
    </span>
  )

  const cellState = (day: string) =>
    cn(
      "cursor-pointer outline-none transition-colors hover:bg-muted/60 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring",
      !onDayClick && "cursor-default",
      selectedDay === day && "ring-2 ring-primary ring-inset",
      dragOver === day && "bg-accent",
    )

  return (
    <div className="flex flex-col gap-3">
      {toolbar && (
        <CalendarToolbar
          title={range.title}
          view={view}
          viewSwitch={viewSwitch}
          containsToday={range.start <= CALENDAR_TODAY && CALENDAR_TODAY <= range.end && (view === "week" || CALENDAR_TODAY.startsWith(range.month))}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          titleAs={titleAs}
          onToday={() => navigate(CALENDAR_TODAY)}
          onViewChange={(next) => {
            // Keep the selected day in view when switching, as the source does.
            setView(next)
            onViewChange?.(next)
            if (selectedDay && !calendarRange(anchor, next).cells.some((c) => c.day === selectedDay && c.inMonth)) {
              if (date === undefined) setInnerDate(selectedDay)
              onDateChange?.(selectedDay, calendarRange(selectedDay, next))
            }
          }}
        />
      )}

      {view === "month" ? (
        <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border bg-border text-xs">
          {WEEKDAYS_ID.map((weekday) => (
            <div key={weekday} className="bg-muted px-1 py-1.5 text-center font-medium text-muted-foreground">
              {weekday}
            </div>
          ))}
          {range.cells.map((cell) => {
            if (!cell.inMonth && outsideDays === "blank") return <div key={cell.day} aria-hidden className="min-h-14 bg-muted/30 sm:min-h-24" />
            const events = eventsByDay.get(cell.day) ?? []
            return (
              <div
                key={cell.day}
                {...dayProps(cell.day, events.length)}
                className={cn(
                  "flex min-h-14 min-w-0 flex-col gap-1 bg-card p-1 text-left sm:min-h-24 sm:p-1.5",
                  !cell.inMonth && "bg-muted/30 text-muted-foreground",
                  cellState(cell.day),
                )}
              >
                <span className="flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-1">
                  {dayNumber(cell.day, cell.date)}
                  {events.length > 0 && (
                    <span
                      className={cn(
                        "self-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground tabular-nums",
                        dayCount === "phone" && "sm:hidden",
                      )}
                    >
                      {events.length}
                    </span>
                  )}
                </span>
                <div className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                  {events.slice(0, maxEvents).map((item) => eventLabel(item, cell.day))}
                  {events.length > maxEvents && <span className="px-1 text-[11px] text-muted-foreground">+{events.length - maxEvents} lagi</span>}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-px overflow-hidden rounded-lg border bg-border text-xs sm:grid sm:grid-cols-7">
          {range.cells.map((cell, index) => {
            const events = eventsByDay.get(cell.day) ?? []
            return (
              <div
                key={cell.day}
                {...dayProps(cell.day, events.length)}
                className={cn("flex min-h-14 min-w-0 gap-3 bg-card p-2 text-left sm:min-h-48 sm:flex-col sm:gap-1.5 sm:p-1.5", cellState(cell.day))}
              >
                <span className="flex w-10 shrink-0 flex-col items-center gap-0.5 sm:w-auto sm:flex-row sm:justify-between">
                  <span className="font-medium text-muted-foreground">{WEEKDAYS_ID[index]}</span>
                  {dayNumber(cell.day, cell.date)}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  {events.length === 0 ? (
                    <span className="self-center text-muted-foreground sm:hidden">–</span>
                  ) : (
                    events.map((item) => eventLabel(item, cell.day))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
