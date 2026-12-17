"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { protoToast } from "@/app/(admin)/_p4/proto-toast"
import { formatDate } from "@/lib/format"
import { progressSections, type OnboardingRow } from "@/lib/mock/onboarding"

const allIds = progressSections.flatMap((s) => s.steps.flatMap((st) => [st.id, ...(st.subSteps?.map((x) => x.id) ?? [])]))

/**
 * Detail Onboarding: member info, tutorial and meeting dates, and the progress checklist.
 * Prototype behaviour: ticks and dates live in this dialog's state; mount only while open.
 */
export function OnboardingDetailDialog({
  row,
  onOpenChange,
  onDatesChange,
}: {
  row: OnboardingRow
  onOpenChange: (open: boolean) => void
  onDatesChange: (patch: { tutorialDate?: string | null; meetingDate?: string | null }) => void
}) {
  // Seed a plausible progress from the row's step so the dialog is not empty.
  const [checked, setChecked] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(allIds.map((id, i) => [id, i < Math.round((allIds.length * row.step) / 7)])),
  )
  const [tutorial, setTutorial] = useState(row.tutorialDate ?? "")
  const [meeting, setMeeting] = useState(row.meetingDate ?? "")
  const done = Object.values(checked).filter(Boolean).length
  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }))

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detail Onboarding</DialogTitle>
        </DialogHeader>

        <div className="flex-1 space-y-5 overflow-y-auto pr-1">
          <div className="rounded-lg border p-4">
            <p className="mb-3 text-sm font-semibold">Informasi Member</p>
            <div className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2 text-sm">
              <span className="text-muted-foreground">Member ID</span>
              <span className="font-mono text-xs">{row.member.id}</span>
              <span className="text-muted-foreground">Nama</span>
              <span>{row.member.name}</span>
              <span className="text-muted-foreground">Email</span>
              <span className="min-w-0 break-all">{row.member.email}</span>
              <span className="text-muted-foreground">Paket</span>
              <span>
                <Badge variant="secondary">{row.member.planName}</Badge>
              </span>
              <span className="text-muted-foreground">Tanggal Konversi</span>
              <span>{row.konversiDate ? formatDate(row.konversiDate) : "-"}</span>
              <span className="text-muted-foreground">Tanggal Tutorial</span>
              <Input
                type="date"
                value={tutorial}
                aria-label="Tanggal tutorial"
                onChange={(e) => {
                  setTutorial(e.target.value)
                  onDatesChange({ tutorialDate: e.target.value || null })
                }}
              />
              <span className="text-muted-foreground">Tanggal Meeting</span>
              <Input
                type="date"
                value={meeting}
                aria-label="Tanggal meeting"
                onChange={(e) => {
                  setMeeting(e.target.value)
                  onDatesChange({ meetingDate: e.target.value || null })
                }}
              />
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Progress Onboarding</p>
              <span className="text-xs text-muted-foreground">
                {done}/{allIds.length} selesai
              </span>
            </div>
            {progressSections.map((section) => (
              <div key={section.id} className="rounded-lg border p-4">
                <p className="mb-3 text-xs font-medium">{section.title}</p>
                <div className="space-y-2">
                  {section.steps.map((step) => (
                    <div key={step.id}>
                      <label className="flex cursor-pointer items-center gap-2 text-sm select-none">
                        <Checkbox checked={checked[step.id]} onCheckedChange={() => toggle(step.id)} />
                        {step.number != null ? `${step.number}. ` : ""}
                        {step.label}
                      </label>
                      {step.subSteps && (
                        <div className="mt-1.5 ml-6 space-y-1.5">
                          {step.subSteps.map((sub) => (
                            <label key={sub.id} className="flex cursor-pointer items-center gap-2 text-sm font-light select-none">
                              <Checkbox checked={checked[sub.id]} onCheckedChange={() => toggle(sub.id)} />
                              {sub.label}
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              protoToast("Progress onboarding disimpan")
              onOpenChange(false)
            }}
          >
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
