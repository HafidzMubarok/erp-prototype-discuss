"use client"

import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate, formatRupiah } from "@/lib/format"
import { SUBSCRIPTION_LABEL, discountOf, formatPeriodLabel } from "@/lib/mock/billing"
import type { KonversiInvoice } from "@/lib/mock/konversi-trial"
import { EmptyCell, MemberCell, TableCard } from "../../_components/invoice-parts"
import { EmptyRows, RowsPerPageSelect, SearchInput, TablePagination, Toolbar, usePaging } from "../../_components/table-parts"

export type RowAction = {
  label: string
  icon: React.ReactNode
  onClick: (row: KonversiInvoice) => void
  destructive?: boolean
  disabled?: (row: KonversiInvoice) => boolean
}

type DateColumn = "conversion" | "created" | "archived"

const DATE_HEADER: Record<DateColumn, string> = { conversion: "Tanggal Konversi", created: "Dibuat", archived: "Diarsipkan" }

function readDate(row: KonversiInvoice, which: DateColumn): string | null {
  if (which === "created") return row.createdAt
  if (which === "archived") return row.archivedAt
  return row.conversionDate ?? row.paidAt
}

/**
 * The invoice table behind Sudah Bayar, Tertunda and Arsip: same columns everywhere, only the
 * leading date, the period column and the icon actions differ.
 */
export function KonversiTable({
  rows,
  showPeriod,
  dateColumn,
  actions,
  periodPicker,
  toolbar,
}: {
  rows: KonversiInvoice[]
  showPeriod: boolean
  dateColumn: DateColumn
  actions: RowAction[]
  periodPicker?: React.ReactNode
  toolbar?: React.ReactNode
}) {
  const [search, setSearch] = useState("")
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q ? rows.filter((r) => [r.memberName, r.memberEmail, r.invoiceNumber].some((v) => v.toLowerCase().includes(q))) : rows
  }, [rows, search])
  const paging = usePaging(filtered)
  const colSpan = showPeriod ? 11 : 10

  return (
    <div className="flex flex-col gap-3">
      <Toolbar>
        {periodPicker}
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v)
            paging.setPage(1)
          }}
          placeholder="Cari nama, email, no. invoice..."
        />
        <div className="flex gap-2 md:ml-auto">
          <RowsPerPageSelect value={paging.pageSize} onChange={paging.setPageSize} />
          {toolbar}
        </div>
      </Toolbar>
      <TableCard>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10 text-center">No</TableHead>
              <TableHead>Member</TableHead>
              <TableHead>No. Invoice</TableHead>
              <TableHead>Paket</TableHead>
              <TableHead>Tipe</TableHead>
              <TableHead className="text-right">Potongan</TableHead>
              <TableHead className="text-right">Jumlah Bayar</TableHead>
              {showPeriod && <TableHead>Periode</TableHead>}
              <TableHead>Jatuh Tempo</TableHead>
              <TableHead>{DATE_HEADER[dateColumn]}</TableHead>
              <TableHead className="text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paging.pageRows.length === 0 && <EmptyRows colSpan={colSpan}>Belum ada invoice konversi.</EmptyRows>}
            {paging.pageRows.map((row, i) => {
              const discount = discountOf(row)
              const date = readDate(row, dateColumn)
              return (
                <TableRow key={row.id}>
                  <TableCell className="text-center">{paging.offset + i + 1}</TableCell>
                  <TableCell>
                    <MemberCell name={row.memberName} email={row.memberEmail} />
                  </TableCell>
                  <TableCell className="font-mono text-xs whitespace-nowrap">{row.invoiceNumber}</TableCell>
                  <TableCell>{row.planName}</TableCell>
                  <TableCell>{SUBSCRIPTION_LABEL[row.subscriptionType]}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    {discount > 0 ? <span className="text-destructive">− {formatRupiah(discount)}</span> : EmptyCell}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap tabular-nums">{formatRupiah(row.amount)}</TableCell>
                  {showPeriod && <TableCell className="whitespace-nowrap">{formatPeriodLabel(row.periodMonth, row.periodYear)}</TableCell>}
                  <TableCell className="whitespace-nowrap">{formatDate(row.dueDate)}</TableCell>
                  <TableCell className="whitespace-nowrap">{date ? formatDate(date) : EmptyCell}</TableCell>
                  <TableCell>
                    <div className="flex justify-center gap-1">
                      {actions.map((action) => (
                        <Button
                          key={action.label}
                          variant="outline"
                          size="icon"
                          className={action.destructive ? "bg-card text-destructive hover:text-destructive" : "bg-card"}
                          title={action.label}
                          aria-label={action.label}
                          disabled={action.disabled?.(row)}
                          onClick={() => action.onClick(row)}
                        >
                          {action.icon}
                        </Button>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
        <TablePagination paging={paging} unit="invoice" />
      </TableCard>
    </div>
  )
}
