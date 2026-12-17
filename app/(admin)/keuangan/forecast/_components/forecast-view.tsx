"use client"

import { useMemo, useState } from "react"
import { RiArrowLeftSLine, RiArrowRightSLine, RiLockLine, RiLockUnlockLine } from "@remixicon/react"

import { StatusBadge } from "@/components/layout/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatDate, formatPercent, formatRupiah, formatRupiahOrDash, MONTHS_ID } from "@/lib/format"
import { MOCK_YEAR } from "@/lib/mock/clock"
import { getForecastYear, type ForecastInputRow, type ForecastMonthData } from "@/lib/mock/finance-plan"
import { cn } from "@/lib/utils"
import { Hint, TableCard } from "../../_components/invoice-parts"
import { protoToast } from "../../_components/prototype"

type RowKey = ForecastInputRow | "existingTotal" | "totalIncome" | "initialForecast" | "profitLoss"

const ROWS: { key: RowKey; no: string; label: string; computed: boolean }[] = [
  { key: "existingMonthly", no: "1a", label: "Pemasukan member lama – Bulanan", computed: false },
  { key: "existingAnnual", no: "1b", label: "Pemasukan member lama – Tahunan", computed: false },
  { key: "existingTotal", no: "1", label: "Total pemasukan member lama", computed: true },
  { key: "newMembers", no: "2", label: "Pemasukan member baru", computed: false },
  { key: "totalIncome", no: "3", label: "Total pemasukan", computed: true },
  { key: "notRenewing", no: "4", label: "Tidak Perpanjang", computed: false },
  { key: "initialForecast", no: "5", label: "Forecast awal", computed: true },
  { key: "expenses", no: "6", label: "Estimasi pengeluaran", computed: false },
  { key: "profitLoss", no: "7", label: "Forecast P&L", computed: true },
]

const yearItems = [2024, 2025, 2026, 2027, 2028].map((y) => ({ value: String(y), label: String(y) }))

type EditKind = "correction" | "override" | "input"

/** How a cell is edited, or null when it is read-only. */
function editKind(row: RowKey, month: ForecastMonthData, locked: boolean): EditKind | null {
  if (locked) return null
  if (row === "expenses") return "input"
  if (month.kind === "actual") return row === "notRenewing" || row === "existingMonthly" || row === "existingAnnual" || row === "newMembers" ? "correction" : null
  if (row === "newMembers") return "input"
  if (row === "notRenewing") return "override"
  if (row === "existingMonthly" || row === "existingAnnual") return month.isCurrent ? null : "override"
  return null
}

export function ForecastView() {
  const [year, setYear] = useState(MOCK_YEAR)
  const data = useMemo(() => getForecastYear(year), [year])
  // Prototype state: manual values keyed by year-month-row, locks toggled by hand.
  const [manual, setManual] = useState<Record<string, number | null>>({})
  const [lockOverride, setLockOverride] = useState<Record<string, boolean>>({})

  const keyOf = (month: number, row: string) => `${year}-${month}-${row}`
  const isLocked = (m: ForecastMonthData) => lockOverride[`${year}-${m.month}`] ?? m.lock !== null

  const columns = data.months.map((m) => {
    const value = (row: ForecastInputRow) => (keyOf(m.month, row) in manual ? manual[keyOf(m.month, row)] : m.auto[row])
    const existingTotal = (value("existingMonthly") ?? 0) + (value("existingAnnual") ?? 0)
    const totalIncome = existingTotal + (value("newMembers") ?? 0)
    const initialForecast = totalIncome - (value("notRenewing") ?? 0)
    const expenses = value("expenses")
    const values: Record<RowKey, number | null> = {
      existingMonthly: value("existingMonthly"),
      existingAnnual: value("existingAnnual"),
      existingTotal,
      newMembers: value("newMembers"),
      totalIncome,
      notRenewing: value("notRenewing"),
      initialForecast,
      expenses,
      profitLoss: expenses === null ? null : initialForecast - expenses,
    }
    return { month: m, values }
  })

  const average = (row: RowKey) => columns.reduce((acc, c) => acc + (c.values[row] ?? 0), 0) / 12
  const hasForecast = data.months.some((m) => m.kind === "forecast")
  const hasActual = data.months.some((m) => m.kind === "actual")

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="icon" className="bg-card" onClick={() => setYear(year - 1)} aria-label="Tahun sebelumnya">
            <RiArrowLeftSLine />
          </Button>
          <Select items={yearItems} value={String(year)} onValueChange={(v) => v && setYear(Number(v))}>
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
          <Button variant="outline" size="icon" className="bg-card" onClick={() => setYear(year + 1)} aria-label="Tahun berikutnya">
            <RiArrowRightSLine />
          </Button>
          {year !== MOCK_YEAR && (
            <Button variant="outline" className="bg-card" onClick={() => setYear(MOCK_YEAR)}>
              Tahun ini
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Kolom <span className="font-medium text-foreground/80">Aktual</span> dari invoice · angka bergaris putus-putus bisa diklik untuk diubah ·{" "}
          <span className="rounded bg-highlight/25 px-1 text-foreground">blok kuning</span> = forecast diubah manual ·{" "}
          <span className="rounded border border-dashed border-foreground/50 px-1">bingkai putus-putus</span> = aktual dikoreksi
        </p>
      </div>

      <TableCard>
        <div className="overflow-x-auto">
          <table className="w-full min-w-max caption-bottom text-sm">
            <thead>
              <tr className="border-b">
                <th className="sticky left-0 z-10 min-w-56 border-r bg-card px-3 py-2 text-left align-bottom font-medium">Keterangan</th>
                {columns.map(({ month }) => (
                  <th key={month.month} className="min-w-32 px-3 py-2 align-bottom font-medium">
                    <div className="flex flex-col items-end gap-1">
                      <span title={MONTHS_ID[month.month - 1]}>{MONTHS_ID[month.month - 1].slice(0, 3)}</span>
                      <Badge variant={month.kind === "actual" ? "outline" : "default"} className="font-normal">
                        {month.kind === "actual" ? "Aktual" : month.isCurrent ? "Forecast · bulan ini" : "Forecast"}
                      </Badge>
                      {month.kind === "actual" && (
                        <LockToggle
                          locked={isLocked(month)}
                          lockInfo={month.lock}
                          label={`${MONTHS_ID[month.month - 1]} ${year}`}
                          onToggle={() => {
                            const next = !isLocked(month)
                            setLockOverride((s) => ({ ...s, [`${year}-${month.month}`]: next }))
                            protoToast(`${MONTHS_ID[month.month - 1]} ${year} ${next ? "dikunci" : "dibuka"}`)
                          }}
                        />
                      )}
                    </div>
                  </th>
                ))}
                <th className="min-w-36 px-3 py-2 text-right align-bottom font-medium">Rata-rata</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.key} className="border-b last:border-0">
                  <td className={cn("sticky left-0 z-10 border-r bg-card px-3 py-2.5 whitespace-nowrap", row.computed && "font-bold")}>
                    <span className="inline-block w-6 text-muted-foreground">{row.no}</span>
                    {row.label}
                  </td>
                  {columns.map(({ month, values }) => {
                    const value = values[row.key]
                    const k = keyOf(month.month, row.key)
                    const changed = k in manual
                    const kind = row.computed ? null : editKind(row.key, month, isLocked(month))
                    return (
                      <td key={month.month} className={cn("px-3 py-2.5 text-right whitespace-nowrap tabular-nums", row.computed && "font-bold", month.kind === "actual" && !row.computed && "text-foreground/70")}>
                        {row.key === "profitLoss" ? (
                          value === null ? "-" : <StatusBadge tone={value < 0 ? "danger" : "success"} className="font-bold">{formatRupiah(value)}</StatusBadge>
                        ) : kind ? (
                          <CellEditor
                            value={value}
                            changed={changed}
                            kind={kind}
                            month={month}
                            title={`${row.label} — ${MONTHS_ID[month.month - 1]} ${year}`}
                            auto={month.auto[row.key as ForecastInputRow]}
                            onSave={(next) => {
                              setManual((s) => ({ ...s, [k]: next }))
                              protoToast("Angka forecast diubah")
                            }}
                            onReset={() => {
                              setManual((s) => {
                                const { [k]: _removed, ...rest } = s
                                void _removed
                                return rest
                              })
                              protoToast(kind === "correction" ? "Dikembalikan ke nilai invoice" : "Dikembalikan ke nilai otomatis")
                            }}
                          />
                        ) : (
                          formatRupiahOrDash(value)
                        )}
                      </td>
                    )
                  })}
                  <td className={cn("px-3 py-2.5 text-right whitespace-nowrap tabular-nums", row.computed && "font-bold")}>
                    {row.key === "profitLoss" ? (
                      <StatusBadge tone={average(row.key) < 0 ? "danger" : "success"} className="font-bold">{formatRupiah(average(row.key))}</StatusBadge>
                    ) : (
                      formatRupiah(average(row.key))
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </TableCard>

      {hasActual && (
        <Hint>
          Bulan aktual yang dikoreksi manual bisa berbeda dengan Dashboard dan halaman Keuangan lain, yang tetap memakai data invoice. Kunci bulan yang angkanya sudah pasti supaya tidak
          berubah tanpa sengaja (Estimasi pengeluaran masih bisa diubah dari Dashboard).
        </Hint>
      )}
      {hasForecast && (
        <Hint>
          Tidak Perpanjang (forecast) = rata-rata persentase invoice billing tidak terbayar 3 bulan terakhir{" "}
          <span className="font-medium text-foreground/80">({formatPercent(data.unpaidShare)})</span> × total pemasukan member lama. Bulan berjalan memakai invoice yang sudah terbit; bulan berikutnya memakai
          proyeksi member berbayar.
        </Hint>
      )}
    </div>
  )
}

function LockToggle({ locked, lockInfo, label, onToggle }: { locked: boolean; lockInfo: ForecastMonthData["lock"]; label: string; onToggle: () => void }) {
  return (
    <Button
      variant="ghost"
      size="xs"
      onClick={onToggle}
      className="font-normal text-muted-foreground"
      title={locked && lockInfo ? `Dikunci ${lockInfo.by}, ${formatDate(lockInfo.at)}` : `Kunci ${label}`}
      aria-label={`${locked ? "Buka kunci" : "Kunci"} ${label}`}
    >
      {locked ? <RiLockLine /> : <RiLockUnlockLine />}
      {locked ? "Terkunci" : "Kunci"}
    </Button>
  )
}

function CellEditor({
  value,
  changed,
  kind,
  month,
  title,
  auto,
  onSave,
  onReset,
}: {
  value: number | null
  changed: boolean
  kind: EditKind
  month: ForecastMonthData
  title: string
  auto: number | null
  onSave: (value: number | null) => void
  onReset: () => void
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState("")
  const autoLabel = kind === "correction" ? "nilai invoice" : "nilai otomatis"
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(value === null ? "" : String(value))
        setOpen(next)
      }}
    >
      <PopoverTrigger
        className={cn(
          "cursor-pointer rounded px-1.5 py-0.5 underline decoration-dashed decoration-muted-foreground underline-offset-4 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50",
          changed && kind === "override" && "bg-highlight/25 text-foreground no-underline",
          changed && kind === "correction" && "border border-dashed border-foreground/50 no-underline",
        )}
        aria-label={`Ubah ${title}`}
      >
        {formatRupiahOrDash(value)}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <p className="text-sm font-medium">{title}</p>
        <Input type="number" inputMode="numeric" min={0} step={1000} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Kosongkan = belum diisi" aria-label="Nilai" />
        {kind !== "input" && <Hint>{autoLabel}: {formatRupiahOrDash(auto)}</Hint>}
        {month.kind === "actual" && kind === "correction" && <Hint>Koreksi hanya berlaku di halaman Forecast.</Hint>}
        <div className="flex justify-between gap-2">
          {kind !== "input" ? (
            <Button
              variant="outline"
              size="sm"
              disabled={!changed}
              onClick={() => {
                onReset()
                setOpen(false)
              }}
            >
              Reset ke {autoLabel}
            </Button>
          ) : (
            <span />
          )}
          <Button
            size="sm"
            onClick={() => {
              onSave(draft.trim() === "" ? null : Math.max(Number(draft) || 0, 0))
              setOpen(false)
            }}
          >
            Simpan
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
