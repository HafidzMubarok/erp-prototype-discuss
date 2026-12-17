"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  RiAddLine,
  RiArrowDownSLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiDeleteBinLine,
  RiEditLine,
  RiImageLine,
  RiMore2Fill,
  RiNewspaperLine,
  RiSearchLine,
} from "@remixicon/react"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { StatusBadge } from "@/components/layout/status-badge"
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProtoToaster, protoToast } from "@/app/(admin)/_p4/proto-toast"
import { formatRelativeTime } from "@/lib/format"
import { ARTICLE_STATUS_LABEL, articles as mockArticles, type Article, type ArticleStatus } from "@/lib/mock/articles"

const PAGE_SIZES = ["5", "10", "20"]

export function ArticleList() {
  // Prototype behaviour: changes (status, delete) live in local state only.
  const [items, setItems] = useState<Article[]>(mockArticles)
  const [tab, setTab] = useState<"all" | ArticleStatus>("all")
  const [search, setSearch] = useState("")
  const [pageSize, setPageSize] = useState("5")
  const [page, setPage] = useState(0)
  const [toDelete, setToDelete] = useState<Article | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((a) => (tab === "all" || a.status === tab) && (!q || a.title.toLowerCase().includes(q)))
  }, [items, tab, search])

  const size = Number(pageSize)
  const totalPages = Math.max(1, Math.ceil(filtered.length / size))
  const current = Math.min(page, totalPages - 1)
  const rows = filtered.slice(current * size, current * size + size)

  function setStatus(article: Article, status: ArticleStatus) {
    if (article.status === status) return
    setItems((prev) =>
      prev.map((a) =>
        a.id === article.id
          ? {
              ...a,
              status,
              publishedAt: status === "published" && !a.publishedAt ? "2026-12-17T10:00:00+07:00" : a.publishedAt,
              updatedAt: "2026-12-17T10:00:00+07:00",
            }
          : a
      )
    )
    protoToast(`Status artikel diubah menjadi ${ARTICLE_STATUS_LABEL[status]}`)
  }

  function confirmDelete() {
    if (!toDelete) return
    setItems((prev) => prev.filter((a) => a.id !== toDelete.id))
    protoToast("Artikel dihapus permanen")
    setToDelete(null)
  }

  return (
    <PageContainer>
      <ProtoToaster />
      <PageHeader
        title="Artikel"
        description="Kelola artikel pusat bantuan."
        actions={
          <Button nativeButton={false} render={<Link href="/articles/create" />}>
            <RiAddLine />
            Tulis Artikel
          </Button>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs
          value={tab}
          onValueChange={(v) => {
            setTab(v as "all" | ArticleStatus)
            setPage(0)
          }}
        >
          <TabsList className="w-full md:w-fit">
            <TabsTrigger value="all">Semua</TabsTrigger>
            <TabsTrigger value="draft">Draft</TabsTrigger>
            <TabsTrigger value="published">Published</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1 md:w-64 md:flex-none">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Cari judul artikel"
              placeholder="Cari judul artikel..."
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
      </div>

      <Card className="gap-0 py-0">
        <div className="overflow-x-auto">
          <Table className="min-w-[640px]">
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Penulis</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Diperbarui</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    <div className="flex max-w-96 items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-md border bg-muted text-muted-foreground">
                        <RiImageLine className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{a.title}</p>
                        <p className="truncate text-xs text-muted-foreground">/{a.slug}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{a.author || "-"}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger aria-label={`Ubah status ${a.title}`} className="cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                        <StatusBadge tone={a.status === "published" ? "success" : "neutral"}>
                          {ARTICLE_STATUS_LABEL[a.status]}
                          <RiArrowDownSLine className="size-3" />
                        </StatusBadge>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {(["draft", "published"] as const).map((s) => (
                          <DropdownMenuItem key={s} onClick={() => setStatus(a, s)}>
                            {ARTICLE_STATUS_LABEL[s]}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{formatRelativeTime(a.updatedAt)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Aksi ${a.title}`} />}>
                        <RiMore2Fill />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem render={<Link href={`/articles/edit?id=${a.id}`} />}>
                          <RiEditLine />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onClick={() => setToDelete(a)}>
                          <RiDeleteBinLine />
                          Hapus Permanen
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
                <RiNewspaperLine />
              </EmptyMedia>
              <EmptyTitle>Belum ada artikel</EmptyTitle>
              <EmptyDescription>Tidak ada artikel yang cocok dengan filter atau pencarian Anda.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-sm text-muted-foreground">
          <span>
            {filtered.length} artikel &middot; Halaman {current + 1} dari {totalPages}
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
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Artikel Permanen</AlertDialogTitle>
            <AlertDialogDescription>
              Yakin ingin menghapus permanen artikel <span className="font-medium text-foreground">{toDelete?.title}</span>? Tindakan ini
              tidak dapat dibatalkan. Jika hanya ingin menyembunyikan artikel dari halaman publik, gunakan status <b>Draft</b> saja.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>
              Hapus Permanen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageContainer>
  )
}
