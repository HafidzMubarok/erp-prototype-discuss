"use client"

import { useState } from "react"
import { RiAlertLine, RiArrowDownSLine, RiCheckboxCircleLine, RiCloseCircleLine, RiQuestionLine } from "@remixicon/react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import { formatDate } from "@/lib/format"
import {
  RETENSI_DAY,
  getPriorityActivities,
  priorityDays,
  statusOptions,
  type OnboardingRow,
  type OnboardingStatus,
  type PriorityDay,
} from "@/lib/mock/onboarding"
import { cn } from "@/lib/utils"

const statusTone: Record<OnboardingStatus, StatusTone> = {
  active: "success",
  risk: "warning",
  danger: "danger",
  success: "success",
  failed: "neutral",
}

function BoolRow({ done, label }: { done: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {done ? (
        <RiCheckboxCircleLine className="size-4 shrink-0 text-foreground" />
      ) : (
        <RiCloseCircleLine className="size-4 shrink-0 text-muted-foreground" />
      )}
      {label}
    </div>
  )
}

function DayCard({ day, children }: { day: PriorityDay; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <div className="flex items-center justify-between bg-muted px-3 py-2">
        <span className="text-xs font-semibold">
          {day.day !== RETENSI_DAY ? `H+${day.day} - ` : ""}
          {day.title}
        </span>
        {day.day === RETENSI_DAY && (
          <Popover>
            <PopoverTrigger render={<button type="button" aria-label="Info rencana retensi" />}>
              <RiQuestionLine className="size-3.5 text-muted-foreground" />
            </PopoverTrigger>
            <PopoverContent>
              <p className="text-xs">Untuk member yang tidak aktif atau macet di tengah onboarding.</p>
            </PopoverContent>
          </Popover>
        )}
      </div>
      <div className="space-y-2 px-3 py-2.5">{children}</div>
    </div>
  )
}

function TodoBlock({
  day,
  checked,
  toggle,
}: {
  day: PriorityDay
  checked: Record<string, boolean>
  toggle: (id: string) => void
}) {
  const ids = day.todos.flatMap((t) => [t.id, ...(t.subItems?.map((s) => s.id) ?? [])])
  const done = ids.filter((id) => checked[id]).length
  return (
    <Collapsible>
      <CollapsibleTrigger
        render={<Button variant="ghost" size="xs" className="-ml-1.5 text-muted-foreground" />}
      >
        <RiArrowDownSLine />
        To-do ({done}/{ids.length})
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-1 space-y-1.5">
        {day.todos.map((t) => (
          <div key={t.id}>
            <label className="flex cursor-pointer items-center gap-2 text-sm select-none">
              <Checkbox checked={checked[t.id] ?? false} onCheckedChange={() => toggle(t.id)} />
              {t.label}
            </label>
            {t.subItems && (
              <div className="mt-1 ml-6 space-y-1">
                {t.subItems.map((s) => (
                  <label key={s.id} className="flex cursor-pointer items-center gap-2 text-sm text-foreground/80 select-none">
                    <Checkbox checked={checked[s.id] ?? false} onCheckedChange={() => toggle(s.id)} />
                    {s.label}
                  </label>
                ))}
              </div>
            )}
          </div>
        ))}
        {day.warnings.length > 0 && (
          <div className="mt-1 space-y-1 rounded-md bg-muted px-2.5 py-2">
            {day.warnings.map((w) => (
              <div key={w} className="flex items-start gap-1.5 text-xs">
                <RiAlertLine className="mt-0.5 size-3.5 shrink-0" />
                {w}
              </div>
            ))}
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  )
}

/**
 * "Prioritas 7 Hari": the member's seven-day follow-up programme (goals, activity figures, to-dos and
 * warnings per day). Prototype behaviour: ticks live in this dialog's state; mount only while open.
 */
export function PriorityDialog({ row, onOpenChange }: { row: OnboardingRow; onOpenChange: (open: boolean) => void }) {
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  const a = getPriorityActivities(row)
  const status = statusOptions.find((s) => s.key === row.status)
  const noDate = <span className="text-xs text-muted-foreground">Belum ada tanggal konversi</span>
  const byDay = (n: number) => priorityDays.find((d) => d.day === n)!

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Prioritas 7 Hari</DialogTitle>
          <DialogDescription>
            Tracking aktivitas member onboarding: {row.member.name}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
          <DayCard day={byDay(1)}>
            <span className="text-sm font-semibold">Tujuan:</span>
            <BoolRow done={a.hasIntegrationA} label="Integrasi Marketplace A" />
            <BoolRow done={a.hasIntegrationB} label="Integrasi Marketplace B" />
            <BoolRow done={a.hasScanVerified} label="Scan Resi" />
            <TodoBlock day={byDay(1)} checked={checked} toggle={toggle} />
          </DayCard>

          <DayCard day={byDay(2)}>
            <p className="text-sm">
              <span className="font-semibold">Tujuan:</span>{" "}
              <span className="text-muted-foreground">{byDay(2).goal}</span>
            </p>
            {a.scanCount7Days == null ? (
              noDate
            ) : (
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold">{a.scanCount7Days}</span>
                <span className="text-xs text-muted-foreground">scan (7 hari pertama)</span>
              </div>
            )}
            <TodoBlock day={byDay(2)} checked={checked} toggle={toggle} />
          </DayCard>

          <DayCard day={byDay(3)}>
            <p className="text-sm">
              <span className="font-semibold">Tujuan:</span>{" "}
              <span className="text-muted-foreground">{byDay(3).goal}</span>
            </p>
            {a.activeScanDays == null ? (
              noDate
            ) : (
              <BoolRow
                done={a.activeScanDays > 2}
                label={`${a.activeScanDays > 2 ? "Aktif" : "Belum aktif"} (${a.activeScanDays > 2 ? "> 2 hari scan" : `${a.activeScanDays} hari scan`})`}
              />
            )}
            <TodoBlock day={byDay(3)} checked={checked} toggle={toggle} />
          </DayCard>

          {[4, 5].map((n) => (
            <DayCard key={n} day={byDay(n)}>
              <p className="text-sm">
                <span className="font-semibold">Tujuan:</span>{" "}
                <span className="text-muted-foreground">{byDay(n).goal}</span>
              </p>
              <TodoBlock day={byDay(n)} checked={checked} toggle={toggle} />
            </DayCard>
          ))}

          <DayCard day={byDay(6)}>
            {a.scanPer5Days == null ? (
              noDate
            ) : (
              <div className="mb-1 space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Scan 5 hari</span>
                {a.scanPer5Days.map((e) => (
                  <div key={e.date} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{formatDate(e.date)}</span>
                    <span className="text-xs font-medium">{e.count} scan</span>
                  </div>
                ))}
              </div>
            )}
            <span className="text-sm font-semibold">Tujuan:</span>
            <BoolRow done={a.hasScanReturned} label="Scan Retur" />
            <BoolRow done={a.hasScanCancelled} label="Scan Cancel" />
            <BoolRow done={a.hasReportGenerated} label="Unduh Laporan" />
            <TodoBlock day={byDay(6)} checked={checked} toggle={toggle} />
          </DayCard>

          <DayCard day={byDay(7)}>
            <p className="text-sm">
              <span className="font-semibold">Tujuan:</span>{" "}
              <span className="text-muted-foreground">{byDay(7).goal}</span>
            </p>
            <div className="flex items-center gap-2 text-sm">
              Status onboarding:
              {status ? <StatusBadge tone={statusTone[row.status]}>{status.label}</StatusBadge> : "-"}
            </div>
            <TodoBlock day={byDay(7)} checked={checked} toggle={toggle} />
          </DayCard>

          <DayCard day={byDay(RETENSI_DAY)}>
            <p className="text-sm">
              <span className="font-semibold">Tujuan:</span>{" "}
              <span className={cn("text-muted-foreground")}>{byDay(RETENSI_DAY).goal}</span>
            </p>
            <TodoBlock day={byDay(RETENSI_DAY)} checked={checked} toggle={toggle} />
          </DayCard>
        </div>

        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  )
}
