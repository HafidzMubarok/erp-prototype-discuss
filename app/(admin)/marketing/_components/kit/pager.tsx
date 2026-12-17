"use client"

import { RiArrowLeftDoubleLine, RiArrowLeftSLine, RiArrowRightDoubleLine, RiArrowRightSLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { formatNumber } from "@/lib/format"
import { OptionSelect } from "./option-select"

export const PAGE_SIZES = [10, 25, 50]

const sizeOptions = PAGE_SIZES.map((n) => ({ value: String(n), label: `${n} baris` }))

/** Rows-per-page select, shared by the list toolbars. */
export function PageSizeSelect({ value, onChange, className }: { value: number; onChange: (size: number) => void; className?: string }) {
  return (
    <OptionSelect
      ariaLabel="Baris per halaman"
      value={String(value)}
      options={sizeOptions}
      onChange={(v) => onChange(Number(v))}
      className={className ?? "w-full sm:w-28"}
    />
  )
}

/** "Menampilkan 1–10 dari 148" with first / previous / next / last buttons. */
export function Pager({
  page,
  pageSize,
  total,
  onPage,
}: {
  page: number
  pageSize: number
  total: number
  onPage: (page: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(page, totalPages)
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1
  const to = Math.min(total, current * pageSize)

  return (
    <div className="flex flex-col items-center justify-between gap-2 text-sm sm:flex-row">
      <span className="text-muted-foreground">
        Menampilkan {formatNumber(from)}–{formatNumber(to)} dari {formatNumber(total)}
      </span>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon-sm" aria-label="Halaman pertama" disabled={current <= 1} onClick={() => onPage(1)}>
          <RiArrowLeftDoubleLine />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Halaman sebelumnya" disabled={current <= 1} onClick={() => onPage(current - 1)}>
          <RiArrowLeftSLine />
        </Button>
        <span className="min-w-24 text-center tabular-nums">
          Hal. {current} / {totalPages}
        </span>
        <Button variant="outline" size="icon-sm" aria-label="Halaman berikutnya" disabled={current >= totalPages} onClick={() => onPage(current + 1)}>
          <RiArrowRightSLine />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Halaman terakhir" disabled={current >= totalPages} onClick={() => onPage(totalPages)}>
          <RiArrowRightDoubleLine />
        </Button>
      </div>
    </div>
  )
}
