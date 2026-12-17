"use client"

import { useState } from "react"
import Link from "next/link"
import { RiCheckboxCircleLine } from "@remixicon/react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { cn } from "@/lib/utils"
import { BASE_REASONS, NO_ANSWER_REASON, PLAN_NAMES, type ReasonKey } from "@/lib/mock/trial"
import { Field } from "../../../marketing/_components/kit/field"
import { OptionSelect } from "../../../marketing/_components/kit/option-select"

const planOptions = PLAN_NAMES.map((p) => ({ value: p, label: p }))
const BASE_KEYS = BASE_REASONS.map((r) => r.key)

type Values = {
  email: string
  password: string
  confirmPassword: string
  plan: string
  reasons: ReasonKey[]
  name: string
  phone: string
  address: string
}

const empty: Values = { email: "", password: "", confirmPassword: "", plan: "", reasons: [], name: "", phone: "", address: "" }
type Errors = Partial<Record<keyof Values, string>>

/** Toggling rules of the reasons: "Semua" = all base reasons, "Tidak jawab" is exclusive. */
function toggleReason(current: ReasonKey[], key: ReasonKey | "all"): ReasonKey[] {
  const hasAll = BASE_KEYS.every((k) => current.includes(k))
  if (key === "all") return hasAll ? [] : [...BASE_KEYS]
  if (key === "tidak-jawab") return current.includes(key) ? [] : [key]
  const without = current.filter((k) => k !== "tidak-jawab")
  return without.includes(key) ? without.filter((k) => k !== key) : [...without, key]
}

/**
 * "Tambah Member Trial": the member form with the subscription fixed to Trial. Prototype: nothing
 * is created, the form validates and then shows a confirmation.
 */
export function TrialCreateForm() {
  const [values, setValues] = useState<Values>(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState<string | null>(null)

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = "Masukkan email yang valid."
    if (values.password.length < 6) next.password = "Password minimal 6 karakter."
    if (values.confirmPassword !== values.password) next.confirmPassword = "Password tidak sama."
    if (!values.plan) next.plan = "Pilih paket."
    if (!values.name.trim()) next.name = "Nama pengguna/toko wajib diisi."
    if (values.phone.replace(/\D/g, "").length < 9) next.phone = "Masukkan nomor telepon yang valid."
    if (!values.address.trim()) next.address = "Alamat wajib diisi."
    setErrors(next)
    if (Object.keys(next).length === 0) setDone(values.name.trim())
  }

  if (done) {
    return (
      <PageContainer>
        <PageHeader title="Tambah Member Trial" />
        <Card className="max-w-2xl">
          <CardContent className="flex flex-col items-start gap-4">
            <RiCheckboxCircleLine className="size-8 text-highlight" />
            <div>
              <h2 className="text-lg font-semibold">Member trial &quot;{done}&quot; dibuat</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Ini prototipe: tidak ada akun yang benar-benar dibuat dan daftar Trial tidak berubah.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/members/trial" className={buttonVariants()}>
                Kembali ke daftar Trial
              </Link>
              <Button variant="outline" onClick={() => { setValues(empty); setDone(null) }}>
                Tambah lagi
              </Button>
            </div>
          </CardContent>
        </Card>
      </PageContainer>
    )
  }

  const hasAll = BASE_KEYS.every((k) => values.reasons.includes(k))
  const reasonChips: { key: ReasonKey | "all"; label: string; pressed: boolean }[] = [
    ...BASE_REASONS.map((r) => ({ key: r.key, label: r.label, pressed: values.reasons.includes(r.key) })),
    { key: "all", label: "Semua", pressed: hasAll },
    { key: NO_ANSWER_REASON.key, label: NO_ANSWER_REASON.label, pressed: values.reasons.includes("tidak-jawab") },
  ]

  return (
    <PageContainer>
      <PageHeader title="Tambah Member Trial" description="Langganan otomatis berstatus Trial. Data contoh: tidak ada akun yang dibuat." />
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle className="text-lg">Data member</CardTitle>
        </CardHeader>
        <form onSubmit={submit} noValidate>
          <CardContent className="grid grid-cols-1 gap-4 pb-4">
            <Field label="Email" htmlFor="tm-email" required error={errors.email}>
              <Input id="tm-email" type="email" inputMode="email" autoComplete="off" placeholder="nama@domain.example" value={values.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} className="bg-card" />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Password" htmlFor="tm-password" required error={errors.password}>
                <Input id="tm-password" type="password" autoComplete="new-password" value={values.password} onChange={(e) => set("password", e.target.value)} aria-invalid={!!errors.password} className="bg-card" />
              </Field>
              <Field label="Ulangi password" htmlFor="tm-confirm" required error={errors.confirmPassword}>
                <Input id="tm-confirm" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={(e) => set("confirmPassword", e.target.value)} aria-invalid={!!errors.confirmPassword} className="bg-card" />
              </Field>
            </div>
            <Field label="Paket" htmlFor="tm-plan" required error={errors.plan}>
              <OptionSelect id="tm-plan" ariaLabel="Paket" value={values.plan} onChange={(v) => set("plan", v)} options={planOptions} placeholder="Pilih paket" className="w-full" />
            </Field>
            <Field label="Alasan berlangganan" hint="Boleh lebih dari satu. “Semua” memilih kelima alasan; “Tidak jawab” berdiri sendiri.">
              <div role="group" aria-label="Alasan berlangganan" className="flex flex-wrap gap-1.5">
                {reasonChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={chip.pressed}
                    onClick={() => set("reasons", toggleReason(values.reasons, chip.key))}
                    className={cn(
                      "h-8 rounded-lg border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      chip.pressed ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
                    )}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Nama pengguna/toko" htmlFor="tm-name" required error={errors.name}>
              <Input id="tm-name" value={values.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} className="bg-card" />
            </Field>
            <Field label="Telepon" htmlFor="tm-phone" required error={errors.phone}>
              <Input id="tm-phone" type="tel" inputMode="tel" value={values.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors.phone} className="bg-card" />
            </Field>
            <Field label="Alamat" htmlFor="tm-address" required error={errors.address}>
              <Textarea id="tm-address" rows={3} value={values.address} onChange={(e) => set("address", e.target.value)} aria-invalid={!!errors.address} className="bg-card" />
            </Field>
          </CardContent>
          <CardFooter className="flex-col gap-2 sm:flex-row">
            <Button type="submit" className="w-full sm:w-auto">
              Simpan
            </Button>
            <Link href="/members/trial" className={cn(buttonVariants({ variant: "secondary" }), "w-full sm:w-auto")}>
              Kembali
            </Link>
          </CardFooter>
        </form>
      </Card>
    </PageContainer>
  )
}
