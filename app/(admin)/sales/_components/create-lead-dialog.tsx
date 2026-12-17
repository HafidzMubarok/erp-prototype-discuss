"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { SalesLead } from "@/lib/mock/sales"
import { Field } from "../../marketing/_components/kit/field"

let created = 0

/** "Tambah Lead": only a phone number is needed, the lead starts as New today. */
export function CreateLeadDialog({
  open,
  onOpenChange,
  existingPhones,
  onCreate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  existingPhones: string[]
  onCreate: (lead: SalesLead) => void
}) {
  const [phone, setPhone] = useState("")
  const [error, setError] = useState<string | null>(null)

  const submit = () => {
    const digits = phone.replace(/\D/g, "")
    if (digits.length < 9) {
      setError("Masukkan nomor HP yang valid (minimal 9 digit).")
      return
    }
    const normalized = phone.trim()
    if (existingPhones.includes(normalized)) {
      setError("Nomor ini sudah ada di daftar lead.")
      return
    }
    created += 1
    onCreate({
      id: `LD-N${String(created).padStart(3, "0")}`,
      phone: normalized,
      leadDate: "2026-12-17",
      leadSize: "micro",
      status: "new",
      statusUpdatedAt: "2026-12-17T10:00:00+07:00",
      lastFuAt: null,
      lastAction: null,
      lostReason: null,
      notes: "",
    })
    setPhone("")
    setError(null)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { onOpenChange(next); if (!next) setError(null) }}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Tambah Lead</DialogTitle>
          <DialogDescription>Lead baru masuk dengan status New.</DialogDescription>
        </DialogHeader>
        <Field label="No HP" htmlFor="lead-phone" required error={error}>
          <Input
            id="lead-phone"
            inputMode="tel"
            placeholder="08xx-xxxx-xxxx"
            value={phone}
            aria-invalid={!!error}
            onChange={(e) => { setPhone(e.target.value); setError(null) }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="bg-card"
          />
        </Field>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={submit}>Tambah</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
