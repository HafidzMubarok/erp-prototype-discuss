"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { RiCalendarLine, RiInformationLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { MonthCalendar } from "@/components/calendar/month-calendar"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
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

const CHIP_TONE: Record<MemberStatus, string> = {
  active: "border-success/25 bg-success/10 text-success",
  inactive: "border-warning/25 bg-warning/10 text-warning",
  expired: "border-destructive/25 bg-destructive/10 text-destructive",
}
const STATUS_LABEL: Record<MemberStatus, string> = { active: "Aktif", inactive: "Tidak aktif", expired: "Expired" }

export function MemberCalendar() {
  const { notify, toaster } = useProtoToast()
  const [date, setDate] = useState(MOCK_TODAY)
  const [population, setPopulation] = useState("all")
  const [selected, setSelected] = useState<string | null>(null)
  // Expiry days moved by drag and drop (prototype: kept in component state only).
  const [moved, setMoved] = useState<Record<string, string>>({})
  const [drop, setDrop] = useState<{ member: Member; day: string } | null>(null)

  const expiryOf = (m: Member) => moved[m.id] ?? m.expiredAt
  const monthPrefix = date.slice(0, 7)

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
            <MonthCalendar
              date={date}
              onDateChange={(next) => {
                setDate(next)
                setSelected(null)
              }}
              eventsByDay={byDay}
              selectedDay={selected}
              onDayClick={setSelected}
              countLabel={(n) => `${n} member expired`}
              outsideDays="blank"
              titleAs="h2"
              eventTitle={(m) => `${m.name} · ${STATUS_LABEL[memberStatus(expiryOf(m), m.lastScan)]}`}
              renderEvent={(m) => (
                <span className={cn("block truncate rounded border px-1 py-0.5 text-[0.7rem] leading-tight", CHIP_TONE[memberStatus(expiryOf(m), m.lastScan)])}>{m.name}</span>
              )}
              onMoveEvent={(id, day) => {
                const member = members.find((m) => m.id === id)
                if (member && expiryOf(member) !== day) setDrop({ member, day })
              }}
            />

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
