"use client"

import { useState } from "react"
import {
  RiArrowLeftDoubleLine,
  RiArrowLeftSLine,
  RiArrowRightDoubleLine,
  RiArrowRightSLine,
  RiSearchLine,
} from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

/** Search box with a magnifier icon. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Cari...",
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <div className={cn("relative min-w-0 flex-1 md:max-w-64", className)}>
      <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="bg-card pl-8"
      />
    </div>
  )
}

const pageSizeItems = [10, 25, 50].map((n) => ({ value: String(n), label: `${n} baris` }))

export function RowsPerPageSelect({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <Select items={pageSizeItems} value={String(value)} onValueChange={(v) => v && onChange(Number(v))}>
      <SelectTrigger className="w-full bg-card md:w-28" aria-label="Baris per halaman">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {pageSizeItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Client-side paging over an already filtered list. `reset` any filter change by calling `setPage(1)`. */
export function usePaging<T>(rows: T[], initialPageSize = 10) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSizeState] = useState(initialPageSize)
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, totalPages)
  return {
    page: current,
    pageSize,
    totalPages,
    total: rows.length,
    offset: (current - 1) * pageSize,
    pageRows: rows.slice((current - 1) * pageSize, current * pageSize),
    setPage,
    setPageSize: (size: number) => {
      setPageSizeState(size)
      setPage(1)
    },
  }
}

export type Paging = ReturnType<typeof usePaging>

export function TablePagination({ paging, unit = "data" }: { paging: Paging; unit?: string }) {
  const { page, totalPages, total, setPage } = paging
  return (
    <div className="flex flex-col items-center justify-between gap-2 border-t px-3 py-3 text-sm sm:flex-row">
      <span className="text-muted-foreground">
        {total.toLocaleString("id-ID")} {unit} · Halaman {page} dari {totalPages}
      </span>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" className="bg-card" disabled={page <= 1} onClick={() => setPage(1)} aria-label="Halaman pertama">
          <RiArrowLeftDoubleLine />
        </Button>
        <Button variant="outline" size="icon" className="bg-card" disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Halaman sebelumnya">
          <RiArrowLeftSLine />
        </Button>
        <Button variant="outline" size="icon" className="bg-card" disabled={page >= totalPages} onClick={() => setPage(page + 1)} aria-label="Halaman berikutnya">
          <RiArrowRightSLine />
        </Button>
        <Button variant="outline" size="icon" className="bg-card" disabled={page >= totalPages} onClick={() => setPage(totalPages)} aria-label="Halaman terakhir">
          <RiArrowRightDoubleLine />
        </Button>
      </div>
    </div>
  )
}

/** Row shown when a filter leaves nothing. */
export function EmptyRows({ colSpan, children = "Tidak ada data yang cocok." }: { colSpan: number; children?: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-muted-foreground">
        {children}
      </td>
    </tr>
  )
}

/** Filter toolbar row: wraps on phones, search grows. */
export function Toolbar({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center", className)}>{children}</div>
}
