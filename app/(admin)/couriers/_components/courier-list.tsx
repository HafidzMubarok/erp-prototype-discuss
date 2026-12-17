"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { RiAddLine, RiArrowLeftSLine, RiArrowRightSLine, RiDeleteBinLine, RiEditLine, RiSearchLine, RiTruckLine } from "@remixicon/react"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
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
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ProtoToaster, protoToast } from "@/app/(admin)/_p4/proto-toast"
import { courierCodeLabel, courierGroups as mockGroups, type CourierGroup } from "@/lib/mock/couriers"
import { CourierLogo } from "./courier-logo"

const PAGE_SIZES = ["5", "10", "20"]

function uniqueCodes(group: CourierGroup) {
  return [...new Set(group.codes.map(courierCodeLabel))]
}

export function CourierList() {
  // Prototype behaviour: deleting only changes local state.
  const [items, setItems] = useState<CourierGroup[]>(mockGroups)
  const [search, setSearch] = useState("")
  const [pageSize, setPageSize] = useState("5")
  const [page, setPage] = useState(0)
  const [toDelete, setToDelete] = useState<CourierGroup | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((g) => !q || g.name.toLowerCase().includes(q) || g.codes.some((c) => c.code.toLowerCase().includes(q)))
  }, [items, search])

  const size = Number(pageSize)
  const totalPages = Math.max(1, Math.ceil(filtered.length / size))
  const current = Math.min(page, totalPages - 1)
  const start = current * size
  const rows = filtered.slice(start, start + size)

  function confirmDelete() {
    if (!toDelete) return
    setItems((prev) => prev.filter((g) => g.id !== toDelete.id))
    protoToast(`Kurir ${toDelete.name} dihapus`)
    setToDelete(null)
  }

  return (
    <PageContainer>
      <ProtoToaster />
      <PageHeader
        title="Kurir"
        description="Kelompok kurir beserta kode untuk tiap marketplace."
        actions={
          <Button nativeButton={false} render={<Link href="/couriers/create" />}>
            <RiAddLine />
            Tambah Kurir
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1 md:max-w-sm md:flex-none md:basis-sm">
          <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Cari kurir"
            placeholder="Cari kelompok atau kode..."
            className="pl-8"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
          />
        </div>
        <Select
          value={pageSize}
          onValueChange={(v) => {
            if (!v) return
            setPageSize(v)
            setPage(0)
          }}
        >
          <SelectTrigger aria-label="Baris per halaman" className="w-24 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((s) => (
              <SelectItem key={s} value={s}>
                {s} / hal
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="gap-0 py-0">
        <div className="overflow-x-auto">
          <Table className="min-w-[640px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-12 text-center">No</TableHead>
                <TableHead>Kelompok</TableHead>
                <TableHead>Kode</TableHead>
                <TableHead>Logo</TableHead>
                <TableHead className="w-24 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((g, i) => (
                <TableRow key={g.id}>
                  <TableCell className="text-center text-muted-foreground">{start + i + 1}</TableCell>
                  <TableCell className="font-medium">{g.name}</TableCell>
                  <TableCell>
                    <div className="max-w-md whitespace-normal text-muted-foreground">{uniqueCodes(g).join(", ")}</div>
                  </TableCell>
                  <TableCell>
                    <CourierLogo name={g.name} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Edit ${g.name}`}
                        nativeButton={false}
                        render={<Link href={`/couriers/edit?courier_group_id=${g.id}`} />}
                      >
                        <RiEditLine />
                      </Button>
                      <Button variant="outline" size="icon-sm" aria-label={`Hapus ${g.name}`} className="text-destructive" onClick={() => setToDelete(g)}>
                        <RiDeleteBinLine />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {rows.length === 0 && (
          <Empty className="border-0">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <RiTruckLine />
              </EmptyMedia>
              <EmptyTitle>Kurir tidak ditemukan</EmptyTitle>
              <EmptyDescription>Coba kata kunci lain atau tambahkan kelompok kurir baru.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-sm text-muted-foreground">
          <span>
            {filtered.length} kelompok &middot; Halaman {current + 1} dari {totalPages}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
              <RiArrowLeftSLine />
              Sebelumnya
            </Button>
            <Button variant="outline" size="sm" disabled={current >= totalPages - 1} onClick={() => setPage(current + 1)}>
              Berikutnya
              <RiArrowRightSLine />
            </Button>
          </div>
        </div>
      </Card>

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kurir</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin akan menghapus kurir <span className="font-medium text-foreground">{toDelete?.name}</span>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageContainer>
  )
}
