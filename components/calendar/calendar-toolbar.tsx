"use client"

import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { CalendarView } from "./calendar-dates"

/**
 * The calendar's toolbar: title of the visible range, prev / next, "Hari ini" (disabled while today
 * is in view) and, with `viewSwitch`, the "Bulan / Minggu" tabs. Below `sm` the title takes its own
 * line above the controls, so a 360 px phone keeps the controls on one row.
 */
export function CalendarToolbar({
  title,
  view,
  viewSwitch,
  containsToday,
  onPrev,
  onNext,
  onToday,
  onViewChange,
  titleAs: Title = "h3",
}: {
  title: string
  titleAs?: "h2" | "h3"
  view: CalendarView
  viewSwitch: boolean
  containsToday: boolean
  onPrev: () => void
  onNext: () => void
  onToday: () => void
  onViewChange: (view: CalendarView) => void
}) {
  const unit = view === "week" ? "Minggu" : "Bulan"
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <Title className="text-base font-semibold" aria-live="polite">
        {title}
      </Title>
      <div className="flex flex-wrap items-center gap-1">
        <Button variant="outline" size="icon-sm" aria-label={`${unit} sebelumnya`} onClick={onPrev}>
          <RiArrowLeftSLine />
        </Button>
        <Button variant="outline" size="sm" disabled={containsToday} onClick={onToday}>
          Hari ini
        </Button>
        <Button variant="outline" size="icon-sm" aria-label={`${unit} berikutnya`} onClick={onNext}>
          <RiArrowRightSLine />
        </Button>
        {viewSwitch && (
          <Tabs value={view} onValueChange={(value) => onViewChange(value === "week" ? "week" : "month")} className="ml-auto sm:ml-2">
            <TabsList aria-label="Tampilan kalender">
              <TabsTrigger value="month" className="px-2.5">
                Bulan
              </TabsTrigger>
              <TabsTrigger value="week" className="px-2.5">
                Minggu
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}
      </div>
    </div>
  )
}
