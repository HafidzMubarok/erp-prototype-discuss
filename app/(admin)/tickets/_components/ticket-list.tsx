"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  RiAddLine,
  RiArrowDownSLine,
  RiDeleteBinLine,
  RiEditLine,
  RiInboxLine,
  RiMore2Fill,
  RiSearchLine,
  RiStarFill,
  RiStarLine,
} from "@remixicon/react"
import { ProtoToaster, protoToast } from "@/app/(admin)/_p4/proto-toast"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatRelativeTime } from "@/lib/format"
import {
  CURRENT_ADMIN_ID,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  categoryLabel,
  getTicketAdmin,
  priorityLabel,
  statusLabel,
  ticketAdmins,
  tickets as initialTickets,
  type Ticket,
  type TicketStatus,
} from "@/lib/mock/tickets"
import { CategoryBadge, PriorityBadge, TicketStatusBadge } from "./badges"
import { DeleteTicketDialog } from "./delete-ticket-dialog"
import { OptionSelect } from "./option-select"
import { TicketFormSheet, type TicketDraft } from "./ticket-form-sheet"

type StatusTab = "AKTIF" | TicketStatus | "SELESAI" | "SEMUA"

const ACTIVE: TicketStatus[] = ["OPEN", "IN_PROGRESS", "PENDING"]
const DONE: TicketStatus[] = ["RESOLVED", "CLOSED"]

function matchesTab(status: TicketStatus, tab: StatusTab) {
  if (tab === "SEMUA") return true
  if (tab === "AKTIF") return ACTIVE.includes(status)
  if (tab === "SELESAI") return DONE.includes(status)
  return status === tab
}

const tabs: { key: StatusTab; label: string }[] = [
  { key: "AKTIF", label: "Aktif" },
  { key: "OPEN", label: statusLabel.OPEN },
  { key: "IN_PROGRESS", label: statusLabel.IN_PROGRESS },
  { key: "PENDING", label: statusLabel.PENDING },
  { key: "SELESAI", label: "Selesai" },
  { key: "SEMUA", label: "Semua" },
]

const ALL = "all"
const assigneeOptions = [{ value: ALL, label: "Semua Assignee" }, ...ticketAdmins.map((a) => ({ value: a.id, label: a.name }))]
const priorityOptions = [
  { value: ALL, label: "Semua Prioritas" },
  ...TICKET_PRIORITIES.map((p) => ({ value: p, label: priorityLabel[p] })),
]
const categoryOptions = [
  { value: ALL, label: "Semua Kategori" },
  ...TICKET_CATEGORIES.map((c) => ({ value: c, label: categoryLabel[c] })),
]
const pageSizeOptions = [10, 25, 50].map((n) => ({ value: String(n), label: `${n} / halaman` }))

export function TicketList() {
  // Prototype behaviour: tickets, pins and edits live in component state and reset on reload.
  const [items, setItems] = useState<Ticket[]>(initialTickets)
  const [pinned, setPinned] = useState<string[]>([])
  const [tab, setTab] = useState<StatusTab>("AKTIF")
  const [search, setSearch] = useState("")
  const [assignee, setAssignee] = useState(ALL)
  const [priority, setPriority] = useState(ALL)
  const [category, setCategory] = useState(ALL)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<Ticket | null>(null)
  const [deleting, setDeleting] = useState<Ticket | null>(null)

  // Filters other than the status tab, used for the tab counts as well.
  const baseFiltered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter(
      (t) =>
        (assignee === ALL || t.assigneeIds.includes(assignee)) &&
        (priority === ALL || t.priority === priority) &&
        (category === ALL || t.category === category) &&
        (q === "" || t.title.toLowerCase().includes(q) || t.id.toLowerCase().includes(q))
    )
  }, [items, search, assignee, priority, category])

  const counts = useMemo(() => {
    const c = {} as Record<StatusTab, number>
    for (const { key } of tabs) c[key] = baseFiltered.filter((t) => matchesTab(t.status, key)).length
    return c
  }, [baseFiltered])

  const rows = useMemo(() => {
    const list = baseFiltered.filter((t) => matchesTab(t.status, tab))
    // Pinned tickets first, then newest.
    return list.sort((a, b) => {
      const pa = pinned.includes(a.id) ? 1 : 0
      const pb = pinned.includes(b.id) ? 1 : 0
      if (pa !== pb) return pb - pa
      return b.createdAt.localeCompare(a.createdAt)
    })
  }, [baseFiltered, tab, pinned])

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(page, pageCount - 1)
  const visible = rows.slice(safePage * pageSize, safePage * pageSize + pageSize)
  const hasFilter = search !== "" || assignee !== ALL || priority !== ALL || category !== ALL

  function resetFilters() {
    setSearch("")
    setAssignee(ALL)
    setPriority(ALL)
    setCategory(ALL)
    setPage(0)
  }

  function changeStatus(ticket: Ticket, status: TicketStatus) {
    if (status === ticket.status) return
    setItems((prev) => prev.map((t) => (t.id === ticket.id ? { ...t, status } : t)))
    protoToast(`Status ${ticket.id} diubah menjadi ${statusLabel[status]}.`)
  }

  function createTicket(draft: TicketDraft) {
    const number = Math.max(...items.map((t) => t.ticketNumber)) + 1
    const created: Ticket = {
      ...draft,
      id: `TKT-${number}`,
      ticketNumber: number,
      status: "OPEN",
      reporterId: CURRENT_ADMIN_ID,
      comments: [],
      // Prototype behaviour: the mock clock is fixed, so new tickets are stamped "just now".
      createdAt: "2026-12-17T10:00:00+07:00",
      updatedAt: "2026-12-17T10:00:00+07:00",
      resolvedAt: null,
    }
    setItems((prev) => [created, ...prev])
    setTab("AKTIF")
    protoToast(`Tiket ${created.id} dibuat.`)
  }

  function updateTicket(draft: TicketDraft) {
    if (!editing) return
    const id = editing.id
    setItems((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              title: draft.title,
              description: draft.description,
              category: draft.category,
              priority: draft.priority,
              tags: draft.tags,
              incidentAt: draft.incidentAt,
              dueDate: draft.dueDate,
            }
          : t
      )
    )
    protoToast(`Tiket ${id} disimpan.`)
  }

  function deleteTicket(ticket: Ticket) {
    setItems((prev) => prev.filter((t) => t.id !== ticket.id))
    setDeleting(null)
    protoToast(`Tiket ${ticket.id} dihapus.`)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Tiket"
        description="Laporan dan permintaan dari member serta tugas internal tim."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <RiAddLine />
            Buat Tiket
          </Button>
        }
      />

      <Card className="min-w-0 gap-4 p-4">
        {/* Status tabs: scroll sideways inside the card on narrow screens */}
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <Tabs
            value={tab}
            onValueChange={(v) => {
              setTab(v as StatusTab)
              setPage(0)
            }}
          >
            <TabsList className="w-max">
              {tabs.map(({ key, label }) => (
                <TabsTrigger key={key} value={key} className="px-3">
                  {label}
                  <span className="text-xs text-muted-foreground tabular-nums">{counts[key]}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative min-w-0 sm:col-span-2 lg:col-span-1">
            <RiSearchLine className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" />
            <Input
              className="bg-card pl-8"
              placeholder="Cari judul tiket..."
              aria-label="Cari judul tiket"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(0)
              }}
            />
          </div>
          <OptionSelect
            options={assigneeOptions}
            value={assignee}
            onChange={(v) => {
              setAssignee(v)
              setPage(0)
            }}
            ariaLabel="Filter assignee"
          />
          <OptionSelect
            options={priorityOptions}
            value={priority}
            onChange={(v) => {
              setPriority(v)
              setPage(0)
            }}
            ariaLabel="Filter prioritas"
          />
          <OptionSelect
            options={categoryOptions}
            value={category}
            onChange={(v) => {
              setCategory(v)
              setPage(0)
            }}
            ariaLabel="Filter kategori"
          />
        </div>
        {hasFilter && (
          <div>
            <Button variant="ghost" size="sm" onClick={resetFilters} className="text-muted-foreground">
              Reset filter
            </Button>
          </div>
        )}

        <div className="overflow-x-auto rounded-lg border">
          <Table className="min-w-[56rem]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">#</TableHead>
                <TableHead>Judul</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Prioritas</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead>Dibuat</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Aksi</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8}>
                    <Empty className="border-0 py-10">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <RiInboxLine />
                        </EmptyMedia>
                        <EmptyTitle>Tidak ada tiket</EmptyTitle>
                        <EmptyDescription>Tidak ada tiket yang cocok dengan filter ini.</EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  </TableCell>
                </TableRow>
              ) : (
                visible.map((t) => {
                  const isPinned = pinned.includes(t.id)
                  const assignees = t.assigneeIds.map((id) => getTicketAdmin(id)?.name ?? "")
                  return (
                    <TableRow key={t.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">{t.id}</TableCell>
                      <TableCell className="max-w-72">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={isPinned ? "Lepas sematan" : "Sematkan tiket"}
                            aria-pressed={isPinned}
                            className="shrink-0 text-muted-foreground hover:text-foreground"
                            onClick={() => setPinned((prev) => (isPinned ? prev.filter((x) => x !== t.id) : [...prev, t.id]))}
                          >
                            {isPinned ? <RiStarFill className="size-4 text-highlight" /> : <RiStarLine className="size-4" />}
                          </button>
                          <Link href={`/tickets/${t.id}`} className="min-w-0 hover:underline" title="Lihat detail">
                            <p className="truncate font-medium">{t.title}</p>
                            {t.tags.length > 0 && <p className="truncate text-xs text-muted-foreground">{t.tags.join(", ")}</p>}
                          </Link>
                        </div>
                      </TableCell>
                      <TableCell>
                        <CategoryBadge category={t.category} />
                      </TableCell>
                      <TableCell>
                        <PriorityBadge priority={t.priority} />
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            className="inline-flex cursor-pointer items-center gap-0.5 rounded-4xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                            aria-label={`Ubah status ${t.id}`}
                          >
                            <TicketStatusBadge status={t.status} />
                            <RiArrowDownSLine className="size-3.5 text-muted-foreground" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            {TICKET_STATUSES.map((s) => (
                              <DropdownMenuItem key={s} onClick={() => changeStatus(t, s)}>
                                {statusLabel[s]}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                      <TableCell className="text-sm">
                        {assignees.length === 0 ? (
                          <span className="text-muted-foreground">-</span>
                        ) : (
                          <span className="block max-w-40 truncate" title={assignees.join(", ")}>
                            {assignees[0]}
                            {assignees.length > 1 && <span className="text-muted-foreground"> +{assignees.length - 1}</span>}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                        {formatRelativeTime(t.createdAt)}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={<Button variant="ghost" size="icon-sm" aria-label={`Aksi ${t.id}`} />}
                          >
                            <RiMore2Fill />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditing(t)}>
                              <RiEditLine />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem variant="destructive" onClick={() => setDeleting(t)}>
                              <RiDeleteBinLine />
                              Hapus
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            {rows.length === 0
              ? "0 tiket"
              : `Menampilkan ${safePage * pageSize + 1}-${safePage * pageSize + visible.length} dari ${rows.length} tiket`}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <OptionSelect
              options={pageSizeOptions}
              value={String(pageSize)}
              onChange={(v) => {
                setPageSize(Number(v))
                setPage(0)
              }}
              size="sm"
              className="w-32 bg-card"
              ariaLabel="Jumlah baris per halaman"
            />
            <Button variant="outline" size="sm" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>
              Sebelumnya
            </Button>
            <span className="text-xs text-muted-foreground tabular-nums">
              {safePage + 1} / {pageCount}
            </span>
            <Button variant="outline" size="sm" disabled={safePage >= pageCount - 1} onClick={() => setPage(safePage + 1)}>
              Berikutnya
            </Button>
          </div>
        </div>
      </Card>

      <TicketFormSheet open={createOpen} onOpenChange={setCreateOpen} ticket={null} onSubmit={createTicket} />
      <TicketFormSheet
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        ticket={editing}
        onSubmit={updateTicket}
      />
      <DeleteTicketDialog ticket={deleting} onOpenChange={(open) => !open && setDeleting(null)} onConfirm={deleteTicket} />
      <ProtoToaster />
    </PageContainer>
  )
}
