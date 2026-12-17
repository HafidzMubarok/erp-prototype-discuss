"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { PLAN_OPTIONS, SOURCE_LABEL, SUBSCRIPTION_LABEL, SUBSCRIPTION_REASONS, type AppSource, type SubscriptionType } from "@/lib/mock/members"
import { cn } from "@/lib/utils"

export type MemberFormValues = {
  email: string
  password: string
  confirmPassword: string
  name: string
  phone: string
  address: string
  planId: string
  source: AppSource
  subscription: SubscriptionType
  subscriptionReason: string[]
  expiredDate: string
}

export const EMPTY_FORM: MemberFormValues = {
  email: "",
  password: "",
  confirmPassword: "",
  name: "",
  phone: "",
  address: "",
  planId: "",
  source: "currentApp",
  subscription: "BULANAN",
  subscriptionReason: [],
  expiredDate: "",
}

export function emailError(email: string): string | undefined {
  if (!email.trim()) return "Email wajib diisi."
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? undefined : "Format email tidak valid."
}

const ALL_KEY = "SEMUA"
const NO_ANSWER_KEY = "TIDAK_JAWAB"
const BASE_KEYS = SUBSCRIPTION_REASONS.map((r) => r.key as string)

function Field({ id, label, required, error, children }: { id: string; label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function FormSelect({ id, value, options, onChange, placeholder }: { id: string; value: string; options: { key: string; label: string }[]; onChange: (v: string) => void; placeholder: string }) {
  return (
    <Select value={value || null} onValueChange={(v) => onChange(v ?? "")} items={options.map((o) => ({ value: o.key, label: o.label }))}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.key} value={o.key}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Toggle chips for "Alasan Berlangganan". "Semua" picks every reason; "Tidak jawab" stands alone. */
function ReasonPicker({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  const allSelected = BASE_KEYS.every((k) => value.includes(k))
  const toggle = (key: string) => {
    if (key === ALL_KEY) return onChange(allSelected ? [] : [...BASE_KEYS])
    if (key === NO_ANSWER_KEY) return onChange(value.includes(key) ? [] : [key])
    const rest = value.filter((k) => k !== NO_ANSWER_KEY)
    onChange(rest.includes(key) ? rest.filter((k) => k !== key) : [...rest, key])
  }
  const options = [...SUBSCRIPTION_REASONS.map((r) => ({ key: r.key as string, label: r.label })), { key: ALL_KEY, label: "Semua" }, { key: NO_ANSWER_KEY, label: "Tidak jawab" }]
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Alasan berlangganan">
      {options.map((o) => {
        const active = o.key === ALL_KEY ? allSelected : value.includes(o.key)
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(o.key)}
            className={cn(
              "rounded-lg border px-2.5 py-1 text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Shared fields of "Tambah Member" and "Edit Member". */
export function MemberFormFields({
  values,
  onChange,
  mode,
  hideSourceAndSubscription = false,
}: {
  values: MemberFormValues
  onChange: <K extends keyof MemberFormValues>(key: K, value: MemberFormValues[K]) => void
  mode: "create" | "edit"
  hideSourceAndSubscription?: boolean
}) {
  const plans = PLAN_OPTIONS[values.source]
  const subscriptions = (Object.keys(SUBSCRIPTION_LABEL) as SubscriptionType[]).filter((s) => s !== "TRIAL" || values.source === "currentApp")
  return (
    <div className="grid grid-cols-1 gap-4">
      <Field id="email" label="Email" required error={values.email.trim() ? emailError(values.email) : undefined}>
        <Input id="email" type="email" inputMode="email" autoComplete="off" placeholder="nama@domain.example" value={values.email} onChange={(e) => onChange("email", e.target.value)} />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="password" label={mode === "create" ? "Password" : "Password (opsional)"} required={mode === "create"}>
          <Input id="password" type="password" autoComplete="new-password" value={values.password} onChange={(e) => onChange("password", e.target.value)} />
        </Field>
        {mode === "create" && (
          <Field id="retype-password" label="Ulangi Password" required error={values.confirmPassword && values.confirmPassword !== values.password ? "Password tidak sama." : undefined}>
            <Input id="retype-password" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={(e) => onChange("confirmPassword", e.target.value)} />
          </Field>
        )}
      </div>

      {mode === "create" && !hideSourceAndSubscription && (
        <Field id="source" label="Versi Aplikasi" required>
          <FormSelect
            id="source"
            value={values.source}
            placeholder="Pilih versi aplikasi"
            options={(["currentApp", "legacyApp"] as AppSource[]).map((s) => ({ key: s, label: SOURCE_LABEL[s] }))}
            onChange={(v) => {
              onChange("source", v as AppSource)
              onChange("planId", "")
              if (v !== "currentApp" && values.subscription === "TRIAL") onChange("subscription", "BULANAN")
            }}
          />
        </Field>
      )}

      <Field id="plan" label="Paket" required>
        <FormSelect id="plan" value={values.planId} placeholder="Pilih paket" options={plans.map((p) => ({ key: p.id, label: p.name }))} onChange={(v) => onChange("planId", v)} />
      </Field>

      {!hideSourceAndSubscription && (
        <Field id="subscription" label="Tipe Langganan" required>
          <FormSelect id="subscription" value={values.subscription} placeholder="Pilih tipe langganan" options={subscriptions.map((s) => ({ key: s, label: SUBSCRIPTION_LABEL[s] }))} onChange={(v) => onChange("subscription", v as SubscriptionType)} />
        </Field>
      )}

      <div className="flex flex-col gap-1.5">
        <Label>Alasan Berlangganan</Label>
        <ReasonPicker value={values.subscriptionReason} onChange={(next) => onChange("subscriptionReason", next)} />
      </div>

      {mode === "edit" && (
        <Field id="expired-date" label="Tanggal Expired" required>
          <Input id="expired-date" type="date" value={values.expiredDate} onChange={(e) => onChange("expiredDate", e.target.value)} />
        </Field>
      )}

      <Field id="name" label="Nama Pengguna/Toko" required>
        <Input id="name" value={values.name} onChange={(e) => onChange("name", e.target.value)} />
      </Field>
      <Field id="phone" label="Telepon" required>
        <Input id="phone" type="tel" inputMode="tel" value={values.phone} onChange={(e) => onChange("phone", e.target.value)} />
      </Field>
      <Field id="address" label="Alamat" required>
        <Textarea id="address" value={values.address} onChange={(e) => onChange("address", e.target.value)} />
      </Field>
    </div>
  )
}
