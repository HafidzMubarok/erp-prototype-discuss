"use client"

import { useState } from "react"
import { RiArrowDownSLine } from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatNumber } from "@/lib/format"
import { addDays, buildScanActivity, dayDiff, MOCK_TODAY, type Member, type ScanActivity, type ScanBucket, type ScanGranularity } from "@/lib/mock/members"
import { cn } from "@/lib/utils"

const GRANULARITY_OPTIONS: { value: ScanGranularity; label: string }[] = [
  { value: "day", label: "Hari" },
  { value: "week", label: "Minggu" },
  { value: "month", label: "Bulan" },
]

const EMPTY_STREAK_MIN_DAYS = 3
const MAX_RANGE_DAYS = 366

/** "Aktivitas" card of the member detail: period, scan totals, chart and drill-down table. */
export function ScanActivityCard({ member }: { member: Member }) {
  const [range, setRange] = useState({ from: addDays(MOCK_TODAY, -29), to: MOCK_TODAY })
  const [override, setOverride] = useState<"auto" | ScanGranularity>("auto")

  const valid = range.from !== "" && range.to !== "" && range.from <= range.to
  const days = valid ? dayDiff(range.from, range.to) + 1 : 0
  const tooLong = days > MAX_RANGE_DAYS
  const activity = valid && !tooLong ? buildScanActivity(member, range.from, range.to, override) : null

  const setPreset = (n: number) => {
    setRange({ from: addDays(MOCK_TODAY, -(n - 1)), to: MOCK_TODAY })
    setOverride("auto")
  }
  const changeRange = (patch: Partial<typeof range>) => {
    setRange((prev) => ({ ...prev, ...patch }))
    // A manual "Hari/Minggu/Bulan" choice made for an old period does not carry over to the new one.
    setOverride("auto")
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <span className="text-xl font-semibold">Aktivitas</span>
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Dari
              <Input type="date" value={range.from} max={MOCK_TODAY} onChange={(e) => changeRange({ from: e.target.value })} className="w-36 text-foreground" />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Sampai
              <Input type="date" value={range.to} max={MOCK_TODAY} onChange={(e) => changeRange({ to: e.target.value })} className="w-36 text-foreground" />
            </label>
            <Button variant="outline" size="sm" onClick={() => setPreset(30)}>
              30 hari
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPreset(90)}>
              90 hari
            </Button>
          </div>
        </div>

        {!valid ? (
          <span className="text-sm text-muted-foreground">Pilih periode scan.</span>
        ) : tooLong ? (
          <span className="text-sm text-destructive">Periode maksimal 1 tahun.</span>
        ) : (
          activity && <ScanActivityBody member={member} activity={activity} override={override} onOverride={setOverride} />
        )}
      </CardContent>
    </Card>
  )
}

function ScanActivityBody({ member, activity, override, onOverride }: { member: Member; activity: ScanActivity; override: "auto" | ScanGranularity; onOverride: (v: "auto" | ScanGranularity) => void }) {
  const active = override === "auto" ? activity.granularity : override
  const numberClass = "block text-2xl font-semibold tabular-nums"
  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Card size="sm" className="bg-muted/50 ring-0">
            <CardHeader>
              <CardTitle>Total Scan</CardTitle>
            </CardHeader>
            <CardContent>
              <span className={numberClass}>{formatNumber(activity.totalScans)}</span>
            </CardContent>
          </Card>
          <Card size="sm" className="bg-muted/50 ring-0">
            <CardHeader>
              <CardTitle>Scan Double</CardTitle>
            </CardHeader>
            <CardContent>
              {member.source === "legacyApp" ? <span className="text-sm text-muted-foreground">Tidak tersedia untuk Aplikasi Lama</span> : <span className={numberClass}>{formatNumber(activity.doubleScans)}</span>}
            </CardContent>
          </Card>
        </div>
        <div className="flex flex-col gap-1.5 rounded-lg bg-muted/30 p-3 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
          <span>
            Estimasi rata-rata/bulan: <strong className="text-foreground">{formatNumber(activity.avgMonthlyScans)}</strong>
          </span>
          <span>
            Hari aktif:{" "}
            <strong className="text-foreground">
              {activity.activeDays} dari {activity.days}
            </strong>
          </span>
          <span>
            Rata-rata/hari aktif: <strong className="text-foreground">{activity.avgPerActiveDay != null ? formatNumber(activity.avgPerActiveDay) : "—"}</strong>
          </span>
          {activity.isForecastEstimate && (
            <Badge variant="outline" className="w-fit">
              Estimasi (&lt;14 hari data)
            </Badge>
          )}
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Tampilkan per</span>
          <div className="flex gap-1">
            {GRANULARITY_OPTIONS.map((opt) => (
              <Button key={opt.value} type="button" size="sm" variant={active === opt.value ? "default" : "outline"} onClick={() => onOverride(opt.value)}>
                {opt.label}
              </Button>
            ))}
          </div>
        </div>
        {override === "auto" && <span className="text-xs text-muted-foreground">dipilih otomatis dari panjang periode</span>}
      </div>

      {activity.buckets.every((b) => b.scan === 0) ? (
        <span className="text-sm text-muted-foreground">Belum ada scan di periode ini.</span>
      ) : (
        <div className="flex flex-col gap-3">
          <ScanChart buckets={activity.buckets} />
          <ScanTable member={member} buckets={activity.buckets} granularity={activity.granularity} scrollable={activity.granularity === "day" && activity.days > 60} />
        </div>
      )}
    </>
  )
}

function ScanChart({ buckets }: { buckets: ScanBucket[] }) {
  const max = Math.max(...buckets.map((b) => b.scan), 1)
  return (
    <div role="img" aria-label="Grafik jumlah scan per periode" className="flex h-36 items-end gap-px rounded-lg border bg-card p-2">
      {buckets.map((bucket) => (
        <div key={bucket.key} title={`${bucket.label}: ${formatNumber(bucket.scan)} scan`} className="flex h-full min-w-0 flex-1 items-end">
          <div className={cn("w-full rounded-t-sm", bucket.scan === 0 ? "bg-muted-foreground/30" : "bg-primary")} style={{ height: bucket.scan === 0 ? 2 : `${Math.max(4, (bucket.scan / max) * 100)}%` }} />
        </div>
      ))}
    </div>
  )
}

type Row = { kind: "bucket"; bucket: ScanBucket } | { kind: "streak"; start: string; end: string; days: number }

/** Folds runs of empty days (3 or more) into one summary row, like the source. */
function toRows(buckets: ScanBucket[], granularity: ScanGranularity): Row[] {
  if (granularity !== "day") return buckets.map((bucket) => ({ kind: "bucket", bucket }))
  const rows: Row[] = []
  let i = 0
  while (i < buckets.length) {
    if (buckets[i].scan === 0) {
      let j = i
      while (j < buckets.length && buckets[j].scan === 0) j++
      if (j - i >= EMPTY_STREAK_MIN_DAYS) {
        rows.push({ kind: "streak", start: buckets[i].label, end: buckets[j - 1].label, days: j - i })
        i = j
        continue
      }
    }
    rows.push({ kind: "bucket", bucket: buckets[i] })
    i++
  }
  return rows
}

function ScanTable({ member, buckets, granularity, scrollable }: { member: Member; buckets: ScanBucket[]; granularity: ScanGranularity; scrollable: boolean }) {
  const rows = toRows(buckets, granularity)
  return (
    <div className={cn(scrollable && "max-h-[400px] overflow-y-auto")}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Periode</TableHead>
            <TableHead>Scan</TableHead>
            <TableHead className="w-8" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) =>
            row.kind === "streak" ? (
              <TableRow key={`streak-${row.start}`}>
                <TableCell colSpan={3} className="text-xs text-muted-foreground">
                  {row.start} – {row.end} · {row.days} hari tanpa scan
                </TableCell>
              </TableRow>
            ) : row.bucket.expandable ? (
              <DrillRow key={row.bucket.key} member={member} bucket={row.bucket} granularity={granularity} />
            ) : (
              <TableRow key={row.bucket.key}>
                <TableCell>{row.bucket.label}</TableCell>
                <TableCell>{formatNumber(row.bucket.scan)} scan</TableCell>
                <TableCell />
              </TableRow>
            ),
          )}
        </TableBody>
      </Table>
    </div>
  )
}

/** A week or month row that opens the next level down (month → week → day). */
function DrillRow({ member, bucket, granularity }: { member: Member; bucket: ScanBucket; granularity: ScanGranularity }) {
  const [open, setOpen] = useState(false)
  const next: ScanGranularity = granularity === "month" ? "week" : "day"
  const detail = open ? buildScanActivity(member, bucket.start, bucket.end, next) : null
  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setOpen((o) => !o)}>
        <TableCell>{bucket.label}</TableCell>
        <TableCell>{formatNumber(bucket.scan)} scan</TableCell>
        <TableCell>
          <button type="button" aria-expanded={open} aria-label={open ? "Tutup rincian" : "Buka rincian"} className="text-muted-foreground">
            <RiArrowDownSLine className={cn("size-4 transition-transform duration-200", open && "rotate-180")} />
          </button>
        </TableCell>
      </TableRow>
      {detail && (
        <TableRow>
          <TableCell colSpan={3} className="bg-muted/30 p-0">
            <div className="px-4 py-2">
              <ScanTable member={member} buckets={detail.buckets} granularity={detail.granularity} scrollable={false} />
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  )
}
