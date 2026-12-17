"use client"

import { useState } from "react"
import { RiAddLine, RiEditLine, RiShutDownLine } from "@remixicon/react"

import { ProtoToaster, protoToast } from "@/app/(admin)/_p4/proto-toast"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { StatusBadge } from "@/components/layout/status-badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatDate, formatNumber, formatRupiahOrDash } from "@/lib/format"
import { currentPlans, legacyPlans, type CurrentPlan, type LegacyPlan } from "@/lib/mock/plans"
import { LegacyPlanDialog, CurrentPlanDialog, TogglePlanDialog } from "./plan-dialogs"

const dash = <span className="text-muted-foreground">-</span>

type Toggle = { name: string; isActive: boolean; apply: () => void }

/** Plans screen: one tab per app version. Prototype behaviour: every change only touches local state. */
export function PlansContent() {
  const [legacy, setLegacy] = useState<LegacyPlan[]>(legacyPlans)
  const [current, setCurrent] = useState<CurrentPlan[]>(currentPlans)
  const [tab, setTab] = useState("lama")
  // `undefined` = closed, `null` = create, object = edit.
  const [legacyForm, setLegacyForm] = useState<LegacyPlan | null | undefined>(undefined)
  const [currentForm, setCurrentForm] = useState<CurrentPlan | null | undefined>(undefined)
  const [toggle, setToggle] = useState<Toggle | null>(null)

  const nextId = (list: { id: number }[]) => Math.max(0, ...list.map((p) => p.id)) + 1

  return (
    <PageContainer>
      <PageHeader
        title="Paket"
        description="Daftar paket langganan untuk Aplikasi Lama dan Aplikasi Baru (harga contoh)."
        actions={
          <Button onClick={() => (tab === "lama" ? setLegacyForm(null) : setCurrentForm(null))}>
            <RiAddLine />
            Tambah Paket
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <TabsList>
          <TabsTrigger value="lama">Aplikasi Lama</TabsTrigger>
          <TabsTrigger value="baru">Aplikasi Baru</TabsTrigger>
        </TabsList>

        <TabsContent value="lama">
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12 text-center">No</TableHead>
                    <TableHead>Nama Paket</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead>Harga</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {legacy.map((p, i) => (
                    <TableRow key={p.id}>
                      <TableCell className="text-center">{i + 1}</TableCell>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="max-w-64 whitespace-normal">{p.description ?? dash}</TableCell>
                      <TableCell>{p.price ? formatRupiahOrDash(p.price) : dash}</TableCell>
                      <TableCell>
                        <StatusBadge tone={p.isActive ? "success" : "neutral"}>{p.isActive ? "Aktif" : "Nonaktif"}</StatusBadge>
                      </TableCell>
                      <TableCell>
                        <RowActions
                          isActive={p.isActive}
                          onEdit={() => setLegacyForm(p)}
                          onToggle={() =>
                            setToggle({
                              name: p.name,
                              isActive: p.isActive,
                              apply: () => setLegacy((l) => l.map((x) => (x.id === p.id ? { ...x, isActive: !x.isActive } : x))),
                            })
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="baru">
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12 text-center">No</TableHead>
                    <TableHead>Nama Paket</TableHead>
                    <TableHead>Harga</TableHead>
                    <TableHead>Durasi</TableHead>
                    <TableHead className="text-right">Batas Order/Bulan</TableHead>
                    <TableHead className="text-right">Batas Toko</TableHead>
                    <TableHead className="text-right">Batas Pengguna</TableHead>
                    <TableHead>Fitur</TableHead>
                    <TableHead>Berlaku s.d.</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {current.map((p, i) => (
                    <TableRow key={p.id}>
                      <TableCell className="text-center">{i + 1}</TableCell>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{p.price ? formatRupiahOrDash(p.price) : dash}</TableCell>
                      <TableCell>{p.durationMonths} bulan</TableCell>
                      <TableCell className="text-right">{p.orderLimit ? formatNumber(p.orderLimit) : "Tanpa batas"}</TableCell>
                      <TableCell className="text-right">{p.shopLimit ? formatNumber(p.shopLimit) : "Tanpa batas"}</TableCell>
                      <TableCell className="text-right">{p.userLimit ? formatNumber(p.userLimit) : "Tanpa batas"}</TableCell>
                      <TableCell className="font-mono text-xs">{p.features.length}/6</TableCell>
                      <TableCell>{formatDate(p.expiredAt)}</TableCell>
                      <TableCell>
                        <StatusBadge tone={p.isActive ? "success" : "neutral"}>{p.isActive ? "Aktif" : "Nonaktif"}</StatusBadge>
                      </TableCell>
                      <TableCell>
                        <RowActions
                          isActive={p.isActive}
                          onEdit={() => setCurrentForm(p)}
                          onToggle={() =>
                            setToggle({
                              name: p.name,
                              isActive: p.isActive,
                              apply: () => setCurrent((l) => l.map((x) => (x.id === p.id ? { ...x, isActive: !x.isActive } : x))),
                            })
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <LegacyPlanDialog
        open={legacyForm !== undefined}
        plan={legacyForm ?? undefined}
        onClose={() => setLegacyForm(undefined)}
        onSave={(data) => {
          setLegacy((l) =>
            legacyForm ? l.map((x) => (x.id === legacyForm.id ? { ...x, ...data } : x)) : [...l, { id: nextId(l), isActive: true, ...data }],
          )
          protoToast(legacyForm ? "Paket diperbarui (contoh)" : "Paket ditambahkan (contoh)")
          setLegacyForm(undefined)
        }}
      />
      <CurrentPlanDialog
        open={currentForm !== undefined}
        plan={currentForm ?? undefined}
        onClose={() => setCurrentForm(undefined)}
        onSave={(data) => {
          setCurrent((l) =>
            currentForm ? l.map((x) => (x.id === currentForm.id ? { ...x, ...data } : x)) : [...l, { id: nextId(l), isActive: true, ...data }],
          )
          protoToast(currentForm ? "Paket diperbarui (contoh)" : "Paket ditambahkan (contoh)")
          setCurrentForm(undefined)
        }}
      />
      <TogglePlanDialog
        target={toggle}
        onClose={() => setToggle(null)}
        onConfirm={() => {
          toggle?.apply()
          protoToast(toggle?.isActive ? "Paket dinonaktifkan (contoh)" : "Paket diaktifkan kembali (contoh)")
          setToggle(null)
        }}
      />
      <ProtoToaster />
    </PageContainer>
  )
}

function RowActions({ isActive, onEdit, onToggle }: { isActive: boolean; onEdit: () => void; onToggle: () => void }) {
  return (
    <div className="flex justify-end gap-1">
      <Button variant="outline" size="icon-sm" onClick={onEdit} aria-label="Edit paket" title="Edit paket">
        <RiEditLine />
      </Button>
      <Button
        variant="outline"
        size="icon-sm"
        onClick={onToggle}
        aria-label={isActive ? "Nonaktifkan paket" : "Aktifkan paket"}
        title={isActive ? "Nonaktifkan paket" : "Aktifkan paket"}
      >
        <RiShutDownLine />
      </Button>
    </div>
  )
}
