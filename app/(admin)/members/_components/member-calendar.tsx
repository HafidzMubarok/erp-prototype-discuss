"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { RiArrowLeftSLine, RiArrowRightSLine, RiCalendarLine, RiInformationLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { MONTHS_ID } from "@/lib/format"
import { formatDay, MOCK_TODAY, members, memberStatus, SOURCE_LABEL, type Member, type MemberStatus } from "@/lib/mock/members"
import { cn } from "@/lib/utils"
import { MEMBER_TABS } from "./member-list"
import { FilterTabs, memberDetailHref, MemberStatusBadge, RouteTabs, EditMemberButton } from "./member-ui"
import { useProtoToast } from "./proto-toast"

const POPULATION_OPTIONS = [
  { key: "all", label: "Semua" },
  { key: "subscribed", label: "Berlangganan" },
  { key: "trial", label: "Trial" },
]
const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]

const CHIP_TONE: Record<MemberStatus, string> = {
  active: "border-success/25 bg-success/10 text-success",
  inactive: "border-warning/25 bg-warning/10 text-warning",
  expired: "border-destructive/25 bg-destructive/10 text-destructive",
}
const STATUS_LABEL: Record<MemberStatus, string> = { active: "Aktif", inactive: "Tidak aktif", expired: "Expired" }

const pad = (n: number) => String(n).padStart(2, "0")
const dayKey = (year: number, month0: number, day: number) => `${year}-${pad(month0 + 1)}-${pad(day)}`

export function MemberCalendar() {
  const { notify, toaster } = useProtoToast()
  const [view, setView] = useState({ year: Number(MOCK_TODAY.slice(0, 4)), month0: Number(MOCK_TODAY.slice(5, 7)) - 1 })
  const [population, setPopulation] = useState("all")
  const [selected, setSelected] = useState<string | null>(null)
  // Expiry days moved by drag and drop (prototype: kept in component state only).
  const [moved, setMoved] = useState<Record<string, string>>({})
  const [drop, setDrop] = useState<{ member: Member; day: string } | null>(null)

  const expiryOf = (m: Member) => moved[m.id] ?? m.expiredAt
  const monthPrefix = `${view.year}-${pad(view.month0 + 1)}`

  const inMonth = useMemo(() => members.filter((m) => (moved[m.id] ?? m.expiredAt).startsWith(monthPrefix)), [moved, monthPrefix])
  const populationCounts = {
    all: inMonth.length,
    subscribed: inMonth.filter((m) => m.subscriptionType !== "TRIAL").length,
    trial: inMonth.filter((m) => m.subscriptionType === "TRIAL").length,
  }
  const shown = inMonth.filter((m) => population === "all" || (population === "trial") === (m.subscriptionType === "TRIAL"))

  const byDay = useMemo(() => {
    const map = new Map<string, Member[]>()
    for (const m of shown) {
      const key = moved[m.id] ?? m.expiredAt
      map.set(key, [...(map.get(key) ?? []), m])
    }
    return map
  }, [shown, moved])

  const statusCounts = { active: 0, inactive: 0, expired: 0 }
  for (const m of shown) statusCounts[memberStatus(expiryOf(m), m.lastScan)]++

  const daysInMonth = new Date(Date.UTC(view.year, view.month0 + 1, 0)).getUTCDate()
  const leading = (new Date(Date.UTC(view.year, view.month0, 1)).getUTCDay() + 6) % 7
  const cells: (number | null)[] = [...Array(leading).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  while (cells.length % 7 !== 0) cells.push(null)

  const shift = (delta: number) => {
    const d = new Date(Date.UTC(view.year, view.month0 + delta, 1))
    setView({ year: d.getUTCFullYear(), month0: d.getUTCMonth() })
    setSelected(null)
  }

  const selectedMembers = selected ? (byDay.get(selected) ?? []) : []

  const confirmDrop = () => {
    if (!drop) return
    setMoved((prev) => ({ ...prev, [drop.member.id]: drop.day }))
    setSelected(drop.day)
    notify(`Expired ${drop.member.name} dipindah ke ${formatDay(drop.day)} (prototipe, data tidak disimpan).`)
    setDrop(null)
  }

  return (
    <PageContainer>
      <PageHeader title="Member" description="Kalender expired member: setiap member ditempatkan pada tanggal expired-nya." />
      <RouteTabs tabs={MEMBER_TABS} />
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <RiInformationLine className="mt-0.5 size-4 shrink-0" />
        Member Aplikasi Baru dan Aplikasi Lama ditempatkan pada tanggal expired-nya, sama dengan kolom Expired di Daftar. Di layar lebar, seret nama member ke tanggal lain untuk mengubah expired-nya.
      </p>

      <FilterTabs label="Populasi" options={POPULATION_OPTIONS} value={population} onChange={(v) => { setPopulation(v); setSelected(null) }} counts={populationCounts} />

      <div className="flex flex-col-reverse items-start gap-6 lg:flex-row">
        <Card className="w-full min-w-0 flex-1">
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">
                {MONTHS_ID[view.month0]} {view.year}
              </h2>
              <div className="flex gap-1">
                <Button variant="outline" size="icon-sm" aria-label="Bulan sebelumnya" onClick={() => shift(-1)}>
                  <RiArrowLeftSLine />
                </Button>
                <Button variant="outline" size="sm" onClick={() => { setView({ year: Number(MOCK_TODAY.slice(0, 4)), month0: Number(MOCK_TODAY.slice(5, 7)) - 1 }); setSelected(null) }}>
                  Hari ini
                </Button>
                <Button variant="outline" size="icon-sm" aria-label="Bulan berikutnya" onClick={() => shift(1)}>
                  <RiArrowRightSLine />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border bg-border text-center text-xs">
              {WEEKDAYS.map((d) => (
                <div key={d} className="bg-muted py-1.5 font-medium text-muted-foreground">
                  {d}
                </div>
              ))}
              {cells.map((day, index) => {
                if (day === null) return <div key={`empty-${index}`} className="min-h-14 bg-muted/30 md:min-h-24" />
                const key = dayKey(view.year, view.month0, day)
                const list = byDay.get(key) ?? []
                const isToday = key === MOCK_TODAY
                const isSelected = key === selected
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelected(key)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      const id = e.dataTransfer.getData("text/plain")
                      const member = members.find((m) => m.id === id)
                      if (member && expiryOf(member) !== key) setDrop({ member, day: key })
                    }}
                    aria-label={`${day} ${MONTHS_ID[view.month0]}, ${list.length} member expired`}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex min-h-14 flex-col items-stretch gap-1 bg-card p-1 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 md:min-h-24 md:p-1.5",
                      isSelected && "ring-2 ring-primary ring-inset",
                    )}
                  >
                    <span className={cn("flex size-5 items-center justify-center self-start rounded-full text-xs", isToday && "bg-primary font-semibold text-primary-foreground")}>{day}</span>
                    {list.length > 0 && (
                      <span className="self-center rounded-full bg-primary px-1.5 text-[0.7rem] font-semibold text-primary-foreground tabular-nums md:hidden">{list.length}</span>
                    )}
                    <span className="hidden flex-col gap-0.5 md:flex">
                      {list.slice(0, 3).map((m) => (
                        <span
                          key={m.id}
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData("text/plain", m.id)}
                          title={`${m.name} · ${STATUS_LABEL[memberStatus(expiryOf(m), m.lastScan)]}`}
                          className={cn("cursor-grab truncate rounded border px-1 py-0.5 text-[0.7rem] leading-tight", CHIP_TONE[memberStatus(expiryOf(m), m.lastScan)])}
                        >
                          {m.name}
                        </span>
                      ))}
                      {list.length > 3 && <span className="px-1 text-[0.7rem] text-muted-foreground">+{list.length - 3} lagi</span>}
                    </span>
                  </button>
                )
              })}
            </div>

            {shown.length === 0 && <p className="text-center text-sm text-muted-foreground">Tidak ada member yang expired pada bulan ini.</p>}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {(Object.keys(statusCounts) as MemberStatus[]).map((s) => (
                <span key={s} className="inline-flex items-center gap-1.5">
                  <span className={cn("size-2.5 rounded-sm border", CHIP_TONE[s])} />
                  {STATUS_LABEL[s]} {statusCounts[s]}
                </span>
              ))}
              <span className="font-medium text-foreground">Total {shown.length} member</span>
            </div>
          </CardContent>
        </Card>

        <div className="w-full shrink-0 lg:w-80">
          {!selected ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border bg-card p-6 text-center">
              <RiCalendarLine className="size-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Klik tanggal atau member untuk melihat daftar member yang expired</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border bg-card">
              <div className="border-b bg-muted/30 px-4 py-3">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Expired</p>
                <p className="mt-0.5 text-sm font-semibold">{new Date(`${selected}T12:00:00+07:00`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })}</p>
                {selectedMembers.length > 0 && <p className="mt-0.5 text-xs text-muted-foreground">{selectedMembers.length} member</p>}
              </div>
              {selectedMembers.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-muted-foreground">Tidak ada member yang expired pada tanggal ini</p>
              ) : (
                <ul className="max-h-[600px] divide-y overflow-y-auto">
                  {selectedMembers.map((m) => (
                    <li key={m.id} className="flex flex-col gap-1 px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <Link href={memberDetailHref(m.id, m.source)} className="min-w-0 truncate text-sm font-medium underline-offset-4 hover:underline">
                          {m.name}
                        </Link>
                        <MemberStatusBadge status={memberStatus(expiryOf(m), m.lastScan)} />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="min-w-0 text-xs text-muted-foreground">
                          {m.plan} · {m.subscriptionType === "TRIAL" ? "Trial" : "Berlangganan"} · {SOURCE_LABEL[m.source]}
                        </p>
                        <EditMemberButton id={m.id} source={m.source} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      <Dialog open={drop !== null} onOpenChange={(open) => !open && setDrop(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{drop && drop.day < MOCK_TODAY ? "Pindahkan expired ke tanggal lampau?" : "Pindahkan tanggal expired?"}</DialogTitle>
            <DialogDescription>
              {drop && drop.day < MOCK_TODAY
                ? "Member akan langsung kehilangan akses karena langganannya dianggap sudah berakhir."
                : drop && `Expired ${drop.member.name} dipindah dari ${formatDay(expiryOf(drop.member))} ke ${formatDay(drop.day)}.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDrop(null)}>
              Batal
            </Button>
            <Button onClick={confirmDrop}>Pindahkan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {toaster}
    </PageContainer>
  )
}
