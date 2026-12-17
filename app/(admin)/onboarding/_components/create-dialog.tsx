"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { onboardingCandidates, versionOptions, type OnboardingMember, type OnboardingVersion } from "@/lib/mock/onboarding"
import { InlineSelect } from "./inline-select"

/** "Buat Onboarding": pick the app version, then a member of that version. Mount only while open. */
export function CreateOnboardingDialog({
  onOpenChange,
  onCreate,
}: {
  onOpenChange: (open: boolean) => void
  onCreate: (version: OnboardingVersion, member: OnboardingMember) => void
}) {
  const [version, setVersion] = useState<OnboardingVersion | null>(null)
  const [memberId, setMemberId] = useState<string | null>(null)
  const candidates = version ? onboardingCandidates[version] : []
  const member = candidates.find((c) => c.id === memberId)

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Buat Onboarding</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label>Versi aplikasi</Label>
            <InlineSelect
              value={version}
              options={versionOptions}
              placeholder="Pilih versi aplikasi"
              ariaLabel="Versi aplikasi"
              className="h-8"
              onChange={(v) => {
                setVersion(v as OnboardingVersion)
                setMemberId(null)
              }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Member</Label>
            <InlineSelect
              // Remounts when the version changes so a previous pick cannot linger.
              key={version ?? "none"}
              value={memberId}
              options={candidates.map((c) => ({ key: c.id, label: `${c.name} (${c.planName})` }))}
              placeholder={version ? "Cari nama member..." : "Pilih versi dahulu"}
              ariaLabel="Member"
              onChange={setMemberId}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button disabled={!version || !member} onClick={() => version && member && onCreate(version, member)}>
            Buat
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
