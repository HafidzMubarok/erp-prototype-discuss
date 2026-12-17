"use client"

import { useMemo, useState } from "react"
import { RiAddLine, RiDeleteBinLine, RiEditLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { StatCard, StatGrid } from "@/components/layout/stat-card"
import { formatDate, formatNumber } from "@/lib/format"
import type { SocialMetric } from "@/lib/mock/marketing"
import { ConfirmDialog } from "../../_components/kit/confirm-dialog"
import { Field } from "../../_components/kit/field"
import { Pager } from "../../_components/kit/pager"
import { useProtoToast } from "../../_components/kit/proto-toast"
import { RowMenu } from "../../_components/kit/row-menu"
import { FollowersChart } from "./followers-chart"

type WithChange = SocialMetric & {
  followersChange: number | null
  reachChange: number | null
  engagementChange: number | null
  postsChange: number | null
}

const diff = (cur: number | null, prev: number | null | undefined) => (cur == null || prev == null ? null : cur - prev)

/** Newest first, each entry with the change since the entry before it. */
function withChanges(list: SocialMetric[]): WithChange[] {
  const asc = [...list].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))
  return asc
    .map((m, i) => {
      const p = asc[i - 1]
      return {
        ...m,
        followersChange: diff(m.followers, p?.followers),
        reachChange: diff(m.reach, p?.reach),
        engagementChange: diff(m.engagement, p?.engagement),
        postsChange: diff(m.posts, p?.posts),
      }
    })
    .reverse()
}

const signed = (value: number) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${formatNumber(Math.abs(value))}`

function Change({ value }: { value: number | null }) {
  if (value === null) return null
  return <span className="ml-1 text-xs font-medium text-muted-foreground">{signed(value)}</span>
}

let created = 0

export function MetricsSection({
  accountId,
  metrics,
  setMetrics,
}: {
  accountId: string
  metrics: SocialMetric[]
  setMetrics: React.Dispatch<React.SetStateAction<SocialMetric[]>>
}) {
  const toast = useProtoToast()
  const rows = useMemo(() => withChanges(metrics.filter((m) => m.accountId === accountId)), [metrics, accountId])
  const [dialog, setDialog] = useState<{ metric?: SocialMetric } | null>(null)
  const [toDelete, setToDelete] = useState<WithChange | null>(null)
  const [page, setPage] = useState(1)
  const pageSize = 10
  const latest = rows[0]
  const previous = rows[1]
  const pageRows = rows.slice((page - 1) * pageSize, page * pageSize)
  const chart = [...rows].reverse().map((m) => ({ label: formatDate(m.recordedAt), value: m.followers }))

  const tiles = [
    ["Followers", latest?.followers, latest?.followersChange],
    ["Reach / impressions", latest?.reach, latest?.reachChange],
    ["Engagement", latest?.engagement, latest?.engagementChange],
    ["Jumlah post", latest?.posts, latest?.postsChange],
  ] as const

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <CardTitle>Metrik</CardTitle>
          <span className="text-xs text-muted-foreground">
            {latest
              ? `Data per ${formatDate(latest.recordedAt)}${previous ? `, dibanding ${formatDate(previous.recordedAt)}` : ""}`
              : "Belum ada data. Catat angka dari insight platform."}
          </span>
        </div>
        <Button size="sm" className="shrink-0" onClick={() => setDialog({})}>
          <RiAddLine />
          Catat metrik
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <StatGrid>
          {tiles.map(([label, value, change]) => (
            <StatCard
              key={label}
              label={label}
              value={value == null ? "-" : formatNumber(value)}
              subLabel={change == null ? "Belum ada pembanding" : `${signed(change)} dari catatan sebelumnya`}
            />
          ))}
        </StatGrid>

        {chart.length >= 2 && (
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Followers dari waktu ke waktu</span>
            <FollowersChart points={chart} />
          </div>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-xs text-muted-foreground">Riwayat</span>
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead className="text-right">Followers</TableHead>
                  <TableHead className="text-right">Reach / impr.</TableHead>
                  <TableHead className="text-right">Engagement</TableHead>
                  <TableHead className="text-right">Post</TableHead>
                  <TableHead>Catatan</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                      Belum ada metrik.
                    </TableCell>
                  </TableRow>
                )}
                {pageRows.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="whitespace-nowrap">{formatDate(m.recordedAt)}</TableCell>
                    <TableCell className="text-right whitespace-nowrap tabular-nums">
                      {formatNumber(m.followers)}
                      <Change value={m.followersChange} />
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap tabular-nums">
                      {m.reach == null ? "-" : formatNumber(m.reach)}
                      <Change value={m.reachChange} />
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap tabular-nums">
                      {m.engagement == null ? "-" : formatNumber(m.engagement)}
                      <Change value={m.engagementChange} />
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap tabular-nums">
                      {m.posts == null ? "-" : formatNumber(m.posts)}
                      <Change value={m.postsChange} />
                    </TableCell>
                    <TableCell className="max-w-56 truncate text-muted-foreground" title={m.notes ?? undefined}>
                      {m.notes ?? "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <RowMenu
                        label={`Aksi metrik ${formatDate(m.recordedAt)}`}
                        items={[
                          { label: "Edit", icon: <RiEditLine />, onSelect: () => setDialog({ metric: m }) },
                          { label: "Hapus", icon: <RiDeleteBinLine />, destructive: true, onSelect: () => setToDelete(m) },
                        ]}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {rows.length > pageSize && <Pager page={page} pageSize={pageSize} total={rows.length} onPage={setPage} />}
        </div>
      </CardContent>

      {dialog && (
        <MetricDialog
          metric={dialog.metric}
          onClose={() => setDialog(null)}
          onSave={(draft) => {
            created += 1
            const saved: SocialMetric = { ...draft, id: dialog.metric?.id ?? `m-new-${created}`, accountId }
            setMetrics((current) => (dialog.metric ? current.map((m) => (m.id === saved.id ? saved : m)) : [...current, saved]))
            setDialog(null)
            toast(dialog.metric ? "Metrik diperbarui (data contoh)." : "Metrik dicatat (data contoh).")
          }}
        />
      )}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Hapus catatan metrik?"
        description={toDelete ? `Catatan tanggal ${formatDate(toDelete.recordedAt)} dihapus. (Prototipe: data tidak disimpan.)` : ""}
        confirmLabel="Hapus"
        destructive
        onConfirm={() => {
          if (!toDelete) return
          setMetrics((current) => current.filter((m) => m.id !== toDelete.id))
          toast("Catatan metrik dihapus (data contoh).")
        }}
      />
    </Card>
  )
}

function MetricDialog({
  metric,
  onClose,
  onSave,
}: {
  metric?: SocialMetric
  onClose: () => void
  onSave: (m: Omit<SocialMetric, "id" | "accountId">) => void
}) {
  const [day, setDay] = useState(metric?.recordedAt ?? "2026-12-17")
  const [followers, setFollowers] = useState(metric ? String(metric.followers) : "")
  const [reach, setReach] = useState(metric?.reach != null ? String(metric.reach) : "")
  const [engagement, setEngagement] = useState(metric?.engagement != null ? String(metric.engagement) : "")
  const [posts, setPosts] = useState(metric?.posts != null ? String(metric.posts) : "")
  const [notes, setNotes] = useState(metric?.notes ?? "")
  const [errors, setErrors] = useState<Record<string, string>>({})

  const num = (v: string) => (v.trim() === "" ? null : Number(v))
  const submit = () => {
    const next: Record<string, string> = {}
    if (!day) next.day = "Tanggal wajib diisi."
    if (followers.trim() === "" || Number(followers) < 0) next.followers = "Followers wajib diisi (0 atau lebih)."
    setErrors(next)
    if (Object.keys(next).length) return
    onSave({ recordedAt: day, followers: Number(followers), reach: num(reach), engagement: num(engagement), posts: num(posts), notes: notes.trim() || null })
  }

  const numberField = (id: string, label: string, value: string, set: (v: string) => void, error?: string, required?: boolean) => (
    <Field label={label} htmlFor={id} required={required} error={error}>
      <Input id={id} type="number" inputMode="numeric" min={0} value={value} onChange={(e) => set(e.target.value)} className="bg-card" />
    </Field>
  )

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{metric ? "Edit Metrik" : "Catat Metrik"}</DialogTitle>
          <DialogDescription>Salin angka dari insight platform. Kolom selain followers boleh kosong.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Tanggal" htmlFor="mt-day" required error={errors.day} className="sm:col-span-2">
            <Input id="mt-day" type="date" value={day} onChange={(e) => setDay(e.target.value)} className="bg-card" />
          </Field>
          {numberField("mt-followers", "Followers", followers, setFollowers, errors.followers, true)}
          {numberField("mt-reach", "Reach / impressions", reach, setReach)}
          {numberField("mt-engagement", "Engagement", engagement, setEngagement)}
          {numberField("mt-posts", "Jumlah post", posts, setPosts)}
          <Field label="Catatan" htmlFor="mt-notes" className="sm:col-span-2">
            <Textarea id="mt-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="bg-card" />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={submit}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
