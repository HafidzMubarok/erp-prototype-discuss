"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PageContainer } from "@/components/layout/page-header"
import { findMember, formatDay, linkedInvoicesOf, PLAN_OPTIONS, type Member } from "@/lib/mock/members"
import { emailError, MemberFormFields, type MemberFormValues } from "./member-form"
import { useProtoToast } from "./proto-toast"

function valuesOf(member: Member): MemberFormValues {
  return {
    email: member.email,
    password: "",
    confirmPassword: "",
    name: member.name,
    phone: member.phone,
    address: member.address,
    planId: PLAN_OPTIONS[member.source].find((p) => p.name === member.plan)?.id ?? "",
    source: member.source,
    subscription: member.subscriptionType ?? "BULANAN",
    subscriptionReason: member.subscriptionReason,
    expiredDate: member.expiredAt,
  }
}

export function MemberEdit() {
  const id = useSearchParams().get("source_id")
  const member = findMember(id)

  if (!member) {
    return (
      <PageContainer>
        <Card className="w-full max-w-3xl self-center">
          <CardContent className="flex flex-col gap-1 py-6 text-center">
            <span className="text-lg font-semibold">{id ? "Member tidak ditemukan" : "Member belum dipilih"}</span>
            <span className="text-sm text-muted-foreground">{id ? "Member ini mungkin sudah dihapus atau ID-nya tidak valid." : "Buka halaman ini dari daftar Member (parameter source_id tidak ada)."}</span>
          </CardContent>
        </Card>
      </PageContainer>
    )
  }
  // Keyed by member so the form restarts with the right values when the URL points to another member.
  return <EditForm key={member.id} member={member} />
}

function EditForm({ member }: { member: Member }) {
  const router = useRouter()
  const { notify, toaster } = useProtoToast()
  const [values, setValues] = useState<MemberFormValues>(() => valuesOf(member))
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [saved, setSaved] = useState(false)
  const invoices = linkedInvoicesOf(member)

  const update = <K extends keyof MemberFormValues>(key: K, value: MemberFormValues[K]) => setValues((prev) => ({ ...prev, [key]: value }))

  const finish = (linked: number) => {
    // Prototype: nothing is stored.
    setSaved(true)
    setDialogOpen(false)
    notify(linked > 0 ? `Member diperbarui, ${linked} jatuh tempo invoice ikut disamakan (prototipe, data tidak disimpan).` : "Member diperbarui (prototipe, data tidak disimpan).")
    setTimeout(() => router.push("/members"), 1500)
  }

  const submit = (e: React.SyntheticEvent) => {
    e.preventDefault()
    const error = emailError(values.email)
    if (error) return notify(error, "error")
    if (!values.planId || !values.name.trim() || !values.phone.trim() || !values.address.trim() || !values.expiredDate) return notify("Lengkapi paket, tanggal expired, nama, telepon, dan alamat.", "error")
    if (values.expiredDate !== member.expiredAt) {
      setSelected(invoices.map((inv) => inv.id))
      setDialogOpen(true)
      return
    }
    finish(0)
  }

  return (
    <PageContainer>
      <Card className="w-full max-w-3xl self-center">
        <CardHeader>
          <CardTitle className="text-xl">Ubah Data Member</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="flex flex-col gap-6">
            <MemberFormFields values={values} onChange={update} mode="edit" />
            <CardFooter className="flex-col gap-2 border-0 bg-transparent p-0 sm:flex-row">
              <Button type="submit" className="w-full sm:w-fit" disabled={saved}>
                Perbarui
              </Button>
              <Button type="button" variant="secondary" className="w-full sm:w-fit" onClick={() => router.back()}>
                Kembali
              </Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Samakan jatuh tempo invoice?</DialogTitle>
            <DialogDescription>
              Expired member diubah menjadi {values.expiredDate ? formatDay(values.expiredDate) : "-"}. Invoice belum lunas bulan ini bisa ikut memakai tanggal yang sama.
            </DialogDescription>
          </DialogHeader>
          <ul className="flex flex-col gap-2">
            {invoices.map((inv) => (
              <li key={inv.id}>
                <label className="flex items-start gap-2 text-sm">
                  <Checkbox checked={selected.includes(inv.id)} onCheckedChange={(checked) => setSelected((prev) => (checked ? [...prev, inv.id] : prev.filter((x) => x !== inv.id)))} className="mt-0.5" />
                  <span className="flex flex-col">
                    <span className="font-medium">{inv.number}</span>
                    <span className="text-xs text-muted-foreground">
                      {inv.period} · jatuh tempo {formatDay(inv.dueDate)}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => finish(0)}>
              Simpan tanpa invoice
            </Button>
            <Button onClick={() => finish(selected.length)}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {toaster}
    </PageContainer>
  )
}
