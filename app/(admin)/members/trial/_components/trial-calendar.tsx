"use client"

import { useMemo, useState } from "react"
import { RiCalendarEventLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { PageContainer } from "@/components/layout/page-header"
import { StatusBadge } from "@/components/layout/status-badge"
import { CalendarChip, CALENDAR_TODAY, calendarRange, MonthCalendar } from "@/components/calendar/month-calendar"
import { formatDate } from "@/lib/format"
import { TODAY_KEY, trialArchive, trialMembers, trialStatus, type TrialMember, type TrialStatus } from "@/lib/mock/trial"
import { Field } from "../../../marketing/_components/kit/field"
import { ProtoToastProvider, useProtoToast } from "../../../marketing/_components/kit/proto-toast"
import { TrialHeader, TrialStatusBadge } from "./trial-shared"

const ALL_MEMBERS: TrialMember[] = [...trialMembers, ...trialArchive]

export function TrialCalendar() {
  return (
    <ProtoToastProvider>
      <CalendarContent />
    </ProtoToastProvider>
  )
}

function CalendarContent() {
  const toast = useProtoToast()
  // Prototype: moved expiry days live in state only. Keyed by member id.
  const [moved, setMoved] = useState<Record<string, string>>({})
  const [date, setDate] = useState(CALENDAR_TODAY)
  const month = calendarRange(date, "month")
  const monthKey = month.month
  const [selectedDay, setSelectedDay] = useState<string | null>(TODAY_KEY)
  const [moving, setMoving] = useState<{ member: TrialMember; day: string } | null>(null)

  const expiryOf = (m: TrialMember) => moved[m.id] ?? m.expiredAt

  const entries = useMemo(
    () => ALL_MEMBERS.map((m) => ({ id: m.id, m, expiredAt: moved[m.id] ?? m.expiredAt, status: trialStatus(m, moved[m.id] ?? m.expiredAt) })),
    [moved],
  )
  const byDay = useMemo(() => {
    const map = new Map<string, typeof entries>()
    for (const e of entries) map.set(e.expiredAt, [...(map.get(e.expiredAt) ?? []), e])
    return map
  }, [entries])

  const monthCounts = useMemo(() => {
    const counts: Record<TrialStatus, number> = { active: 0, inactive: 0, expired: 0 }
    for (const e of entries) if (e.expiredAt.startsWith(monthKey)) counts[e.status] += 1
    return { counts, total: counts.active + counts.inactive + counts.expired }
  }, [entries, monthKey])

  const selectedItems = selectedDay ? (byDay.get(selectedDay) ?? []) : []

  return (
    <PageContainer>
      <TrialHeader description="Kalender masa berakhir trial: tiap member ditempatkan pada hari trialnya berakhir. Seret member ke hari lain untuk memindahkan expired (data contoh)." />

      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <Card className="w-full min-w-0 flex-1">
          <CardContent className="flex flex-col gap-4">
            <MonthCalendar
              date={date}
              onDateChange={(next) => {
                setDate(next)
                setSelectedDay(null)
              }}
              eventsByDay={byDay}
              selectedDay={selectedDay}
              onDayClick={setSelectedDay}
              countLabel={(n) => `${n} trial berakhir`}
              dayCount="always"
              eventTitle={(e) => e.m.name}
              renderEvent={(e) => (
                <CalendarChip className={e.status === "expired" ? "opacity-60" : e.status === "inactive" ? "border-dashed" : undefined}>{e.m.name}</CalendarChip>
              )}
              onMoveEvent={(id, day) => {
                const member = ALL_MEMBERS.find((m) => m.id === id)
                if (member && expiryOf(member) !== day) setMoving({ member, day })
              }}
            />
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">
                {month.title}:
              </span>
              <StatusBadge tone="success">Aktif {monthCounts.counts.active}</StatusBadge>
              <StatusBadge tone="warning">Tidak aktif {monthCounts.counts.inactive}</StatusBadge>
              <StatusBadge tone="danger">Expired {monthCounts.counts.expired}</StatusBadge>
              <span className="text-muted-foreground">· Total {monthCounts.total}</span>
            </div>
            {monthCounts.total === 0 && <p className="text-sm text-muted-foreground">Tidak ada member trial yang berakhir pada bulan ini.</p>}
          </CardContent>
        </Card>

        <Card className="w-full shrink-0 lg:w-80">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RiCalendarEventLine className="size-4" />
              Trial Berakhir
            </CardTitle>
            <p className="text-sm text-muted-foreground">{selectedDay ? formatDate(selectedDay) : "Klik tanggal untuk melihat daftar trial yang berakhir"}</p>
          </CardHeader>
          <CardContent>
            {selectedDay && selectedItems.length === 0 && <p className="text-sm text-muted-foreground">Tidak ada trial yang berakhir pada tanggal ini</p>}
            <ul className="flex flex-col divide-y">
              {selectedItems.map((e) => (
                <li key={e.id} className="flex flex-col gap-1.5 py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0 text-sm font-medium break-words">{e.m.name}</span>
                    <TrialStatusBadge status={e.status} />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {e.m.planName} · Daftar {formatDate(e.m.createdAt)}
                  </span>
                  <Button variant="outline" size="xs" className="w-fit" onClick={() => setMoving({ member: e.m, day: e.expiredAt })}>
                    Ubah tanggal expired
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {moving && (
        <MoveExpiryDialog
          key={`${moving.member.id}-${moving.day}`}
          member={moving.member}
          current={expiryOf(moving.member)}
          initialDay={moving.day}
          onClose={() => setMoving(null)}
          onSave={(day) => {
            setMoved((current) => ({ ...current, [moving.member.id]: day }))
            setSelectedDay(day)
            setMoving(null)
            toast(`Expired ${moving.member.name} dipindah ke ${formatDate(day)} (data contoh).`)
          }}
        />
      )}
    </PageContainer>
  )
}

function MoveExpiryDialog({
  member,
  current,
  initialDay,
  onClose,
  onSave,
}: {
  member: TrialMember
  current: string
  initialDay: string
  onClose: () => void
  onSave: (day: string) => void
}) {
  const [day, setDay] = useState(initialDay)
  const past = day < TODAY_KEY
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pindahkan tanggal expired</DialogTitle>
          <DialogDescription>
            {member.name} · expired saat ini {formatDate(current)}
          </DialogDescription>
        </DialogHeader>
        <Field label="Expired baru" htmlFor="expiry-day">
          <Input id="expiry-day" type="date" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} className="bg-card" />
        </Field>
        {past && (
          <p role="alert" className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
            Tanggal ini sudah lewat. Member akan langsung kehilangan akses karena masa trialnya dianggap sudah berakhir.
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button disabled={day === current} onClick={() => onSave(day)}>
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

