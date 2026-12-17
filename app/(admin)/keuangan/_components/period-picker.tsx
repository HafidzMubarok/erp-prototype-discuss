"use client"

import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MONTHS_ID } from "@/lib/format"

const monthItems = MONTHS_ID.map((label, i) => ({ value: String(i + 1), label }))
const yearItems = [2024, 2025, 2026, 2027, 2028].map((y) => ({ value: String(y), label: String(y) }))

/** Previous / next arrows plus a month and a year select, like the source's period control. */
export function PeriodPicker({
  month,
  year,
  onPrev,
  onNext,
  onChange,
}: {
  month: number
  year: number
  onPrev: () => void
  onNext: () => void
  onChange: (month: number, year: number) => void
}) {
  return (
    <div className="flex items-center gap-1.5">
      <Button variant="outline" size="icon" className="bg-card" onClick={onPrev} aria-label="Bulan sebelumnya">
        <RiArrowLeftSLine />
      </Button>
      <Select items={monthItems} value={String(month)} onValueChange={(v) => v && onChange(Number(v), year)}>
        <SelectTrigger className="w-32 bg-card" aria-label="Bulan">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {monthItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select items={yearItems} value={String(year)} onValueChange={(v) => v && onChange(month, Number(v))}>
        <SelectTrigger className="w-24 bg-card" aria-label="Tahun">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {yearItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button variant="outline" size="icon" className="bg-card" onClick={onNext} aria-label="Bulan berikutnya">
        <RiArrowRightSLine />
      </Button>
    </div>
  )
}
