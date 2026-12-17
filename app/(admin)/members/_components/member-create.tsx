"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { PageContainer } from "@/components/layout/page-header"
import { emailError, EMPTY_FORM, MemberFormFields, type MemberFormValues } from "./member-form"
import { useProtoToast } from "./proto-toast"

export function MemberCreate() {
  const router = useRouter()
  const { notify, toaster } = useProtoToast()
  const [values, setValues] = useState<MemberFormValues>(EMPTY_FORM)
  const [saved, setSaved] = useState(false)

  const update = <K extends keyof MemberFormValues>(key: K, value: MemberFormValues[K]) => setValues((prev) => ({ ...prev, [key]: value }))

  const submit = (e: React.SyntheticEvent) => {
    e.preventDefault()
    const error = emailError(values.email)
    if (error) return notify(error, "error")
    if (!values.password) return notify("Password wajib diisi.", "error")
    if (values.password !== values.confirmPassword) return notify("Password tidak sama.", "error")
    if (!values.planId || !values.name.trim() || !values.phone.trim() || !values.address.trim()) return notify("Lengkapi paket, nama, telepon, dan alamat.", "error")
    // Prototype: nothing is stored, the member is not added to the list.
    setSaved(true)
    notify("Member berhasil dibuat (prototipe, data tidak disimpan).")
    setTimeout(() => router.push("/members"), 1500)
  }

  return (
    <PageContainer>
      <Card className="w-full max-w-3xl self-center">
        <CardHeader>
          <CardTitle className="text-xl">Tambah Member Baru</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="flex flex-col gap-6">
            <MemberFormFields values={values} onChange={update} mode="create" />
            <CardFooter className="flex-col gap-2 border-0 bg-transparent p-0 sm:flex-row">
              <Button type="submit" className="w-full sm:w-fit" disabled={saved}>
                Simpan
              </Button>
              <Button type="button" variant="secondary" className="w-full sm:w-fit" onClick={() => router.back()}>
                Kembali
              </Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
      {toaster}
    </PageContainer>
  )
}
