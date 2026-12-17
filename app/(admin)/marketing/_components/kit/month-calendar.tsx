"use client"

import { useState } from "react"
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { MONTHS_ID } from "@/lib/format"
import { MOCK_MONTH, MOCK_YEAR } from "@/lib/mock/clock"
import { cn } from "@/lib/utils"

const DAY_MS = 86_400_000
const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]
const MAX_CHIPS = 3

/** The mock "today" as `YYYY-MM-DD`. */
export const TODAY_DAY = `${MOCK_YEAR}-${String(MOCK_MONTH).padStart(2, "0")}-17`

export type MonthState = { year: number; month: number }
export const INITIAL_MONTH: MonthState = { year: MOCK_YEAR, month: MOCK_MONTH }

function buildCells({ year, month }: MonthState) {
  const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const weeks = Math.ceil((offset + daysInMonth) / 7)
  const start = Date.UTC(year, month - 1, 1 - offset)
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const d = new Date(start + i * DAY_MS)
    return {
      key: d.toISOString().slice(0, 10),
      day: d.getUTCDate(),
      inMonth: d.getUTCMonth() === month - 1,
    }
  })
}

export function shiftMonth({ year, month }: MonthState, delta: number): MonthState {
  const index = year * 12 + (month - 1) + delta
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}

/** `YYYY-MM-DD` range of the month grid, for counting what the month shows. */
export function monthKeyPrefix({ year, month }: MonthState) {
  return `${year}-${String(month).padStart(2, "0")}`
}

/**
 * Month grid (weeks start on Monday). Items sit on the day they belong to: from `sm` up as small
 * chips, on a phone as a count only, since a 7-column grid has no room for text at 360 px. Pick a
 * day to show its list in a side panel. With `onMoveItem`, chips can be dragged onto another day
 * (mouse only; on touch the edit dialog of the item does the same).
 */
export function MonthCalendar<T extends { id: string }>({
  month,
  onMonthChange,
  itemsByDay,
  selectedDay,
  onSelectDay,
  chipLabel,
  chipClassName,
  onMoveItem,
}: {
  month: MonthState
  onMonthChange: (month: MonthState) => void
  itemsByDay: Map<string, T[]>
  selectedDay: string | null
  onSelectDay: (day: string) => void
  chipLabel: (item: T) => React.ReactNode
  chipClassName?: (item: T) => string
  onMoveItem?: (itemId: string, day: string) => void
}) {
  const [dragOver, setDragOver] = useState<string | null>(null)
  const cells = buildCells(month)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold">
          {MONTHS_ID[month.month - 1]} {month.year}
        </h3>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={() => onMonthChange(INITIAL_MONTH)}>
            Hari ini
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Bulan sebelumnya" onClick={() => onMonthChange(shiftMonth(month, -1))}>
            <RiArrowLeftSLine />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Bulan berikutnya" onClick={() => onMonthChange(shiftMonth(month, 1))}>
            <RiArrowRightSLine />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 overflow-hidden rounded-lg border bg-border text-xs" style={{ gap: "1px" }}>
        {WEEKDAYS.map((w) => (
          <div key={w} className="bg-muted px-1 py-1.5 text-center font-medium text-muted-foreground">
            {w}
          </div>
        ))}
        {cells.map((cell) => {
          const items = itemsByDay.get(cell.key) ?? []
          const selected = selectedDay === cell.key
          return (
            <div
              key={cell.key}
              role="button"
              tabIndex={0}
              aria-label={`${cell.day} ${MONTHS_ID[Number(cell.key.slice(5, 7)) - 1]}, ${items.length} item`}
              aria-pressed={selected}
              onClick={() => onSelectDay(cell.key)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  onSelectDay(cell.key)
                }
              }}
              onDragOver={onMoveItem ? (e) => { e.preventDefault(); setDragOver(cell.key) } : undefined}
              onDragLeave={onMoveItem ? () => setDragOver((cur) => (cur === cell.key ? null : cur)) : undefined}
              onDrop={
                onMoveItem
                  ? (e) => {
                      e.preventDefault()
                      setDragOver(null)
                      const id = e.dataTransfer.getData("text/plain")
                      if (id) onMoveItem(id, cell.key)
                    }
                  : undefined
              }
              className={cn(
                "flex min-h-14 cursor-pointer flex-col gap-1 bg-card p-1 text-left outline-none transition-colors hover:bg-muted/60 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring sm:min-h-24 sm:p-1.5",
                !cell.inMonth && "bg-muted/30 text-muted-foreground",
                selected && "ring-2 ring-inset ring-primary",
                dragOver === cell.key && "bg-highlight/20",
              )}
            >
              <div className="flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-1">
                <span
                  className={cn(
                    "inline-flex size-5 items-center justify-center rounded-full text-xs tabular-nums",
                    cell.key === TODAY_DAY && "bg-primary font-semibold text-primary-foreground",
                  )}
                >
                  {cell.day}
                </span>
                {items.length > 0 && (
                  <span className="rounded-full bg-highlight px-1.5 text-[10px] font-semibold tabular-nums text-highlight-foreground">
                    {items.length}
                  </span>
                )}
              </div>
              <div className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                {items.slice(0, MAX_CHIPS).map((item) => (
                  <span
                    key={item.id}
                    draggable={!!onMoveItem}
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", item.id)}
                    title={typeof chipLabel(item) === "string" ? (chipLabel(item) as string) : undefined}
                    className={cn(
                      "block truncate rounded border-l-2 border-l-foreground/40 bg-muted px-1 py-0.5 text-[11px] leading-tight text-foreground",
                      onMoveItem && "cursor-grab active:cursor-grabbing",
                      chipClassName?.(item),
                    )}
                  >
                    {chipLabel(item)}
                  </span>
                ))}
                {items.length > MAX_CHIPS && <span className="px-1 text-[11px] text-muted-foreground">+{items.length - MAX_CHIPS} lagi</span>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
