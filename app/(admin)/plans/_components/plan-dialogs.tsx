"use client"

import { useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { PLAN_FEATURES, type CurrentPlan, type LegacyPlan } from "@/lib/mock/plans"

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}

const toNumberOrNull = (v: string) => (v.trim() === "" ? null : Math.max(0, Number(v)) || null)

type LegacyData = Pick<LegacyPlan, "name" | "description" | "price">

export function LegacyPlanDialog({
  open,
  plan,
  onClose,
  onSave,
}: {
  open: boolean
  plan?: LegacyPlan
  onClose: () => void
  onSave: (data: LegacyData) => void
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        {/* Content unmounts while closed, so the form restarts from `plan` on every open. */}
        <LegacyForm plan={plan} onClose={onClose} onSave={onSave} />
      </DialogContent>
    </Dialog>
  )
}

function LegacyForm({ plan, onClose, onSave }: { plan?: LegacyPlan; onClose: () => void; onSave: (d: LegacyData) => void }) {
  const [name, setName] = useState(plan?.name ?? "")
  const [description, setDescription] = useState(plan?.description ?? "")
  const [price, setPrice] = useState(plan?.price?.toString() ?? "")

  return (
    <>
      <DialogHeader>
        <DialogTitle>{plan ? "Edit Paket" : "Tambah Paket"}</DialogTitle>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <Field id="lp-name" label="Nama Paket">
          <Input id="lp-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Basic, Pro, Premium" />
        </Field>
        <Field id="lp-desc" label="Deskripsi">
          <Textarea id="lp-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Deskripsi singkat (opsional)" />
        </Field>
        <Field id="lp-price" label="Harga (Rp)">
          <Input id="lp-price" type="number" min={0} step={1000} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Contoh: 199000" />
        </Field>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button
          disabled={!name.trim()}
          onClick={() => onSave({ name: name.trim(), description: description.trim() || null, price: toNumberOrNull(price) })}
        >
          {plan ? "Simpan" : "Tambah"}
        </Button>
      </DialogFooter>
    </>
  )
}

type CurrentData = Omit<CurrentPlan, "id" | "isActive">

export function CurrentPlanDialog({
  open,
  plan,
  onClose,
  onSave,
}: {
  open: boolean
  plan?: CurrentPlan
  onClose: () => void
  onSave: (data: CurrentData) => void
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <CurrentForm plan={plan} onClose={onClose} onSave={onSave} />
      </DialogContent>
    </Dialog>
  )
}

function CurrentForm({ plan, onClose, onSave }: { plan?: CurrentPlan; onClose: () => void; onSave: (d: CurrentData) => void }) {
  const [name, setName] = useState(plan?.name ?? "")
  const [price, setPrice] = useState(plan?.price?.toString() ?? "")
  const [duration, setDuration] = useState(String(plan?.durationMonths ?? 1))
  const [orders, setOrders] = useState(plan?.orderLimit?.toString() ?? "")
  const [shops, setShops] = useState(plan?.shopLimit?.toString() ?? "")
  const [users, setUsers] = useState(plan?.userLimit?.toString() ?? "")
  const [expiredAt, setExpiredAt] = useState(plan?.expiredAt ?? "2027-12-31")
  const [features, setFeatures] = useState<string[]>(plan?.features ?? PLAN_FEATURES.map((f) => f.key))

  const valid = name.trim() !== "" && expiredAt !== "" && Number(duration) > 0

  return (
    <>
      <DialogHeader>
        <DialogTitle>{plan ? "Edit Paket Aplikasi Baru" : "Tambah Paket Aplikasi Baru"}</DialogTitle>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <Field id="cp-name" label="Nama Paket">
          <Input id="cp-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Basic, Pro, Premium" />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="cp-price" label="Harga (Rp)">
            <Input id="cp-price" type="number" min={0} step={1000} value={price} onChange={(e) => setPrice(e.target.value)} />
          </Field>
          <Field id="cp-duration" label="Durasi (bulan)">
            <Input id="cp-duration" type="number" min={1} value={duration} onChange={(e) => setDuration(e.target.value)} />
          </Field>
          <Field id="cp-orders" label="Batas order per bulan">
            <Input id="cp-orders" type="number" min={0} value={orders} onChange={(e) => setOrders(e.target.value)} placeholder="Kosong = tanpa batas" />
          </Field>
          <Field id="cp-shops" label="Batas toko">
            <Input id="cp-shops" type="number" min={0} value={shops} onChange={(e) => setShops(e.target.value)} placeholder="Kosong = tanpa batas" />
          </Field>
          <Field id="cp-users" label="Batas pengguna">
            <Input id="cp-users" type="number" min={0} value={users} onChange={(e) => setUsers(e.target.value)} placeholder="Kosong = tanpa batas" />
          </Field>
          <Field id="cp-expired" label="Berlaku sampai">
            <Input id="cp-expired" type="date" value={expiredAt} onChange={(e) => setExpiredAt(e.target.value)} />
          </Field>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Fitur</span>
          <div className="grid grid-cols-1 gap-2 rounded-lg border p-3 sm:grid-cols-2">
            {PLAN_FEATURES.map((f) => (
              <div key={f.key} className="flex items-center gap-2">
                <Checkbox
                  id={`cp-f-${f.key}`}
                  checked={features.includes(f.key)}
                  onCheckedChange={(c) => setFeatures((cur) => (c === true ? [...cur, f.key] : cur.filter((k) => k !== f.key)))}
                />
                <Label htmlFor={`cp-f-${f.key}`} className="font-normal">
                  {f.label}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button
          disabled={!valid}
          onClick={() =>
            onSave({
              name: name.trim(),
              price: toNumberOrNull(price),
              durationMonths: Number(duration),
              orderLimit: toNumberOrNull(orders),
              shopLimit: toNumberOrNull(shops),
              userLimit: toNumberOrNull(users),
              features,
              expiredAt,
            })
          }
        >
          {plan ? "Simpan" : "Tambah"}
        </Button>
      </DialogFooter>
    </>
  )
}

export function TogglePlanDialog({
  target,
  onClose,
  onConfirm,
}: {
  target: { name: string; isActive: boolean } | null
  onClose: () => void
  onConfirm: () => void
}) {
  // Keep the last target while the dialog animates out.
  const [last, setLast] = useState(target)
  if (target && target !== last) setLast(target)
  const t = target ?? last

  return (
    <AlertDialog open={target !== null} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t?.isActive ? "Nonaktifkan Paket" : "Aktifkan Paket"}</AlertDialogTitle>
          <AlertDialogDescription>
            {t?.isActive
              ? `Yakin ingin menonaktifkan paket "${t.name}"? Paket tidak bisa dipilih untuk member baru.`
              : `Aktifkan kembali paket "${t?.name}"?`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction variant={t?.isActive ? "destructive" : "default"} onClick={onConfirm}>
            {t?.isActive ? "Nonaktifkan" : "Aktifkan"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
