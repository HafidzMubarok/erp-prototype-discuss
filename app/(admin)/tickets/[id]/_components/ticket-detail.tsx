"use client"

import Link from "next/link"
import { useState } from "react"
import { RiArrowLeftLine, RiCalendarLine, RiEditLine, RiFileSearchLine, RiTimeLine } from "@remixicon/react"
import { ProtoToaster, protoToast } from "@/app/(admin)/_p4/proto-toast"
import { PageContainer } from "@/components/layout/page-header"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { formatDate, formatRelativeTime } from "@/lib/format"
import {
  CURRENT_ADMIN_ID,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  getTicket,
  getTicketAdmin,
  priorityLabel,
  statusLabel,
  ticketAdmins,
  type Ticket,
  type TicketStatus,
} from "@/lib/mock/tickets"
import { CategoryBadge, PriorityBadge, TicketStatusBadge } from "../../_components/badges"
import { OptionSelect } from "../../_components/option-select"
import { TicketFormSheet, type TicketDraft } from "../../_components/ticket-form-sheet"
import { AssigneeSection, initials } from "./assignee-section"
import { CommentSection } from "./comment-section"
import { MemberSection } from "./member-section"

const statusOptions = TICKET_STATUSES.map((s) => ({ value: s, label: statusLabel[s] }))
const priorityOptions = TICKET_PRIORITIES.map((p) => ({ value: p, label: priorityLabel[p] }))

function BackLink() {
  return (
    <Link href="/tickets" className={buttonVariants({ variant: "ghost", size: "icon" })} aria-label="Kembali ke daftar tiket">
      <RiArrowLeftLine />
    </Link>
  )
}

export function TicketDetail({ id }: { id: string }) {
  // Prototype behaviour: edits live in component state and reset on reload.
  const [ticket, setTicket] = useState<Ticket | null>(() => getTicket(id) ?? null)
  const [editOpen, setEditOpen] = useState(false)

  if (!ticket) {
    return (
      <PageContainer>
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <RiFileSearchLine />
            </EmptyMedia>
            <EmptyTitle>Tiket tidak ditemukan</EmptyTitle>
            <EmptyDescription>Tiket {id} tidak ada atau sudah dihapus.</EmptyDescription>
          </EmptyHeader>
          <Link href="/tickets" className={buttonVariants({ variant: "outline" })}>
            <RiArrowLeftLine />
            Kembali ke daftar tiket
          </Link>
        </Empty>
      </PageContainer>
    )
  }

  const reporter = getTicketAdmin(ticket.reporterId)

  function patch(update: Partial<Ticket>) {
    setTicket((prev) => (prev ? { ...prev, ...update } : prev))
  }

  function changeStatus(status: TicketStatus) {
    patch({ status })
    protoToast(`Status diubah menjadi ${statusLabel[status]}.`)
  }

  function saveEdit(draft: TicketDraft) {
    patch({
      title: draft.title,
      description: draft.description,
      category: draft.category,
      priority: draft.priority,
      tags: draft.tags,
      incidentAt: draft.incidentAt,
      dueDate: draft.dueDate,
    })
    protoToast("Perubahan tiket disimpan.")
  }

  return (
    <PageContainer className="gap-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <BackLink />
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">{ticket.id}</span>
              <TicketStatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <CategoryBadge category={ticket.category} />
            </div>
            <h1 className="text-xl font-semibold break-words">{ticket.title}</h1>
            {ticket.tags.length > 0 && <p className="mt-1 text-xs text-muted-foreground">{ticket.tags.join(", ")}</p>}
          </div>
        </div>
        <Button variant="outline" size="sm" className="shrink-0 bg-card" onClick={() => setEditOpen(true)}>
          <RiEditLine />
          Edit
        </Button>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Left: description and comments */}
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
            <h3 className="text-sm font-semibold">Deskripsi</h3>
            <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{ticket.description}</p>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <CommentSection
              comments={ticket.comments}
              onAdd={(content) => {
                const admin = getTicketAdmin(CURRENT_ADMIN_ID)
                patch({
                  comments: [
                    ...ticket.comments,
                    {
                      id: `c-${ticket.id}-${ticket.comments.length + 1}-new`,
                      content,
                      authorName: admin?.name ?? "Admin",
                      authorAdminId: CURRENT_ADMIN_ID,
                      isEdited: false,
                      createdAt: "2026-12-17T10:00:00+07:00",
                    },
                  ],
                })
                protoToast("Komentar terkirim.")
              }}
              onUpdate={(commentId, content) => {
                patch({ comments: ticket.comments.map((c) => (c.id === commentId ? { ...c, content, isEdited: true } : c)) })
                protoToast("Komentar diperbarui.")
              }}
              onDelete={(commentId) => {
                patch({ comments: ticket.comments.filter((c) => c.id !== commentId) })
                protoToast("Komentar dihapus.")
              }}
            />
          </div>
        </div>

        {/* Right: side info */}
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-4 rounded-lg border bg-card p-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">Status</span>
              <OptionSelect
                options={statusOptions}
                value={ticket.status}
                onChange={(v) => changeStatus(v as TicketStatus)}
                size="sm"
                ariaLabel="Status tiket"
                className="w-full"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">Prioritas</span>
              <OptionSelect
                options={priorityOptions}
                value={ticket.priority}
                onChange={() => {}}
                disabled
                size="sm"
                ariaLabel="Prioritas tiket"
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">Ubah prioritas lewat tombol Edit.</p>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <AssigneeSection
              assigneeIds={ticket.assigneeIds}
              onAdd={(adminId) => {
                patch({ assigneeIds: [...ticket.assigneeIds, adminId] })
                protoToast(`${ticketAdmins.find((a) => a.id === adminId)?.name} ditambahkan sebagai assignee.`)
              }}
              onRemove={(adminId) => {
                patch({ assigneeIds: ticket.assigneeIds.filter((x) => x !== adminId) })
                protoToast("Assignee dihapus.")
              }}
            />
          </div>

          {reporter && (
            <div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
              <h4 className="text-sm font-medium">Pelapor</h4>
              <div className="flex items-center gap-2">
                <Avatar size="sm">
                  <AvatarFallback>{initials(reporter.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm leading-tight font-medium">{reporter.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{reporter.email}</p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-lg border bg-card p-4">
            <MemberSection
              memberIds={ticket.memberIds}
              onAdd={(memberId) => {
                patch({ memberIds: [...ticket.memberIds, memberId] })
                protoToast("Member ditautkan ke tiket.")
              }}
              onRemove={(memberId) => {
                patch({ memberIds: ticket.memberIds.filter((x) => x !== memberId) })
                protoToast("Member dilepas dari tiket.")
              }}
            />
          </div>

          <div className="flex flex-col gap-2.5 rounded-lg border bg-card p-4 text-xs">
            <MetaRow icon={<RiTimeLine className="size-3.5" />} label="Dibuat" value={formatRelativeTime(ticket.createdAt)} />
            <MetaRow icon={<RiTimeLine className="size-3.5" />} label="Diperbarui" value={formatRelativeTime(ticket.updatedAt)} />
            {ticket.incidentAt && (
              <MetaRow icon={<RiCalendarLine className="size-3.5" />} label="Waktu insiden" value={formatDate(ticket.incidentAt)} />
            )}
            {ticket.dueDate && (
              <MetaRow icon={<RiCalendarLine className="size-3.5" />} label="Due date" value={formatDate(ticket.dueDate)} />
            )}
            {ticket.resolvedAt && (
              <>
                <Separator />
                <MetaRow icon={<RiCalendarLine className="size-3.5" />} label="Selesai" value={formatRelativeTime(ticket.resolvedAt)} />
              </>
            )}
          </div>
        </div>
      </div>

      <TicketFormSheet open={editOpen} onOpenChange={setEditOpen} ticket={ticket} onSubmit={saveEdit} />
      <ProtoToaster />
    </PageContainer>
  )
}

function MetaRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      {icon}
      <span>{label}:</span>
      <span className="text-foreground">{value}</span>
    </div>
  )
}
