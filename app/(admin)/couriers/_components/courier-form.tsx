"use client"

import { useState } from "react"
import Link from "next/link"
import { RiAddLine, RiArrowDownSLine, RiCheckLine, RiCloseLine, RiUploadCloud2Line } from "@remixicon/react"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ProtoToaster, protoToast } from "@/app/(admin)/_p4/proto-toast"
import { COURIER_MARKETPLACES, type CourierCode, type CourierGroup, type CourierMarketplace } from "@/lib/mock/couriers"
import { CourierLogo } from "./courier-logo"

/** Shared create / edit form for courier groups (name, logo and codes per marketplace). */
export function CourierForm({ mode, group }: { mode: "create" | "edit"; group?: CourierGroup }) {
  const [name, setName] = useState(group?.name ?? "")
  const [logo, setLogo] = useState<string | null>(group?.logo ?? null)
  const [codes, setCodes] = useState<CourierCode[]>(group?.codes ?? [])
  const [drafts, setDrafts] = useState<Partial<Record<CourierMarketplace, string>>>({})
  const [error, setError] = useState<string | null>(null)

  function addCode(marketplace: CourierMarketplace) {
    const code = drafts[marketplace]?.trim()
    if (!code) return
    if (codes.some((c) => c.code.toUpperCase() === code.toUpperCase())) {
      setError(`Kode kurir ${code.toUpperCase()} sudah ada`)
      return
    }
    setError(null)
    setCodes((prev) => [...prev, { id: `new-${prev.length}-${code}`, code, marketplace }])
    setDrafts((d) => ({ ...d, [marketplace]: "" }))
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError("Nama kelompok wajib diisi")
      return
    }
    setError(null)
    // Prototype behaviour: nothing is stored; only a confirmation is shown.
    protoToast(mode === "create" ? "Kurir ditambahkan (prototipe, data tidak tersimpan)" : "Kurir diperbarui (prototipe, data tidak tersimpan)")
  }

  return (
    <PageContainer>
      <ProtoToaster />
      <PageHeader
        title={mode === "create" ? "Tambah Kurir" : "Edit Kurir"}
        description="Satu kelompok kurir dapat memiliki beberapa kode untuk tiap marketplace."
      />
      <Card>
        <CardContent>
          <form onSubmit={onSubmit} className="flex min-w-0 flex-col gap-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name">Kelompok</Label>
                <Input id="name" placeholder="Nama kelompok kurir" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Logo</Label>
                <div className="flex flex-wrap items-center gap-3">
                  <CourierLogo name={name} className="size-10" />
                  {/* Prototype behaviour: no real upload, it only picks a placeholder file name. */}
                  <Button type="button" variant="outline" onClick={() => setLogo("logo-kurir.png")}>
                    <RiUploadCloud2Line />
                    Upload
                  </Button>
                  {logo && (
                    <Badge variant="outline" className="max-w-full gap-1">
                      <span className="truncate">{logo}</span>
                      <button type="button" aria-label="Hapus logo" onClick={() => setLogo(null)}>
                        <RiCloseLine className="size-3" />
                      </button>
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Label>Kode Marketplace</Label>
              <div className="flex flex-col gap-2 rounded-lg bg-muted p-2">
                {COURIER_MARKETPLACES.map((m) => {
                  const own = codes.filter((c) => c.marketplace === m.key)
                  return (
                    <Collapsible key={m.key} defaultOpen={own.length > 0} className="rounded-md bg-card">
                      <CollapsibleTrigger className="group/trigger flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                        <span className="flex items-center gap-2">
                          {m.label}
                          <span className="text-xs font-normal text-muted-foreground">{own.length} kode</span>
                        </span>
                        <RiArrowDownSLine className="size-4 text-muted-foreground transition-transform group-data-panel-open/trigger:rotate-180" />
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="flex flex-col gap-3 px-3 pb-3">
                          <div className="flex gap-2">
                            <Input
                              aria-label={`Tambah kode ${m.label}`}
                              placeholder="Tambah kode"
                              value={drafts[m.key] ?? ""}
                              onChange={(e) => setDrafts((d) => ({ ...d, [m.key]: e.target.value }))}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault()
                                  addCode(m.key)
                                }
                              }}
                            />
                            <Button type="button" size="icon" aria-label={`Tambah kode ${m.label}`} onClick={() => addCode(m.key)}>
                              <RiAddLine />
                            </Button>
                          </div>
                          {own.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {own.map((c) => (
                                <Badge key={c.id} variant="secondary" className="gap-1">
                                  {c.code}
                                  <button
                                    type="button"
                                    aria-label={`Hapus kode ${c.code}`}
                                    onClick={() => setCodes((prev) => prev.filter((x) => x.id !== c.id))}
                                  >
                                    <RiCloseLine className="size-3" />
                                  </button>
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  )
                })}
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <Button type="submit">
                <RiCheckLine />
                {mode === "create" ? "Simpan" : "Perbarui"}
              </Button>
              <Button variant="secondary" nativeButton={false} render={<Link href="/couriers" />}>
                Kembali
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
