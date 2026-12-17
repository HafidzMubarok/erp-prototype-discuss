"use client"

import { useState } from "react"
import { RiCloseLine } from "@remixicon/react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  categoryLabel,
  getTicketAdmin,
  getTicketMember,
  priorityLabel,
  ticketAdmins,
  ticketMemberDirectory,
  type Ticket,
  type TicketCategory,
  type TicketPriority,
} from "@/lib/mock/tickets"
import { OptionSelect } from "./option-select"
import { TagInput } from "./tag-input"

export type TicketDraft = {
  title: string
  description: string
  category: TicketCategory
  priority: TicketPriority
  tags: string[]
  incidentAt: string | null
  dueDate: string | null
  assigneeIds: string[]
  memberIds: string[]
}

const categoryOptions = TICKET_CATEGORIES.map((c) => ({ value: c, label: categoryLabel[c] }))
const priorityOptions = TICKET_PRIORITIES.map((p) => ({ value: p, label: priorityLabel[p] }))

function TicketForm({
  ticket,
  onSubmit,
  onClose,
}: {
  ticket: Ticket | null
  onSubmit: (draft: TicketDraft) => void
  onClose: () => void
}) {
  const editing = ticket !== null
  const [title, setTitle] = useState(ticket?.title ?? "")
  const [description, setDescription] = useState(ticket?.description ?? "")
  const [category, setCategory] = useState<TicketCategory | null>(ticket?.category ?? null)
  const [priority, setPriority] = useState<TicketPriority>(ticket?.priority ?? "MEDIUM")
  const [tags, setTags] = useState<string[]>(ticket?.tags ?? [])
  const [incidentAt, setIncidentAt] = useState(ticket?.incidentAt ?? "")
  const [dueDate, setDueDate] = useState(ticket?.dueDate ?? "")
  const [assigneeIds, setAssigneeIds] = useState<string[]>(ticket?.assigneeIds ?? [])
  const [memberIds, setMemberIds] = useState<string[]>(ticket?.memberIds ?? [])

  const canSubmit = title.trim() !== "" && description.trim() !== "" && category !== null

  function handleSubmit() {
    if (!canSubmit || category === null) return
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      tags,
      incidentAt: incidentAt || null,
      dueDate: dueDate || null,
      assigneeIds,
      memberIds,
    })
  }

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ticket-title">
            Judul <span className="text-destructive">*</span>
          </Label>
          <Input
            id="ticket-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ringkasan singkat masalah..."
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ticket-description">
            Deskripsi <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="ticket-description"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan masalah secara detail..."
          />
        </div>

        {/* Category and priority */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label>
              Kategori <span className="text-destructive">*</span>
            </Label>
            <OptionSelect
              options={categoryOptions}
              value={category}
              onChange={(v) => setCategory(v as TicketCategory)}
              placeholder="Pilih kategori..."
              ariaLabel="Kategori"
              className="w-full"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Prioritas</Label>
            <OptionSelect
              options={priorityOptions}
              value={priority}
              onChange={(v) => setPriority(v as TicketPriority)}
              ariaLabel="Prioritas"
              className="w-full"
            />
          </div>
        </div>

        {/* Incident time and due date (calendar days) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ticket-incident">Waktu Insiden</Label>
            <Input id="ticket-incident" type="date" value={incidentAt} onChange={(e) => setIncidentAt(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ticket-due">Due Date</Label>
            <Input id="ticket-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>

        <TagInput tags={tags} onChange={setTags} />

        {!editing && (
          <>
            <div className="flex flex-col gap-1.5">
              <Label>Assignee (opsional)</Label>
              <OptionSelect
                options={ticketAdmins.filter((a) => !assigneeIds.includes(a.id)).map((a) => ({ value: a.id, label: a.name }))}
                value={null}
                onChange={(id) => setAssigneeIds((prev) => [...prev, id])}
                placeholder="Pilih assignee..."
                ariaLabel="Tambah assignee"
                className="w-full"
              />
              {assigneeIds.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {assigneeIds.map((id) => (
                    <Badge key={id} variant="outline" className="gap-1 pr-1">
                      {getTicketAdmin(id)?.name}
                      <button
                        type="button"
                        aria-label="Hapus assignee"
                        onClick={() => setAssigneeIds((prev) => prev.filter((x) => x !== id))}
                        className="hover:text-destructive"
                      >
                        <RiCloseLine className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Link Member (opsional)</Label>
              <OptionSelect
                options={ticketMemberDirectory
                  .filter((m) => !memberIds.includes(m.id))
                  .map((m) => ({ value: m.id, label: m.name }))}
                value={null}
                onChange={(id) => setMemberIds((prev) => [...prev, id])}
                placeholder="Cari nama member..."
                ariaLabel="Tambah member"
                className="w-full"
              />
              {memberIds.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {memberIds.map((id) => (
                    <Badge key={id} variant="outline" className="gap-1 pr-1">
                      {getTicketMember(id)?.name}
                      <button
                        type="button"
                        aria-label="Hapus member"
                        onClick={() => setMemberIds((prev) => prev.filter((x) => x !== id))}
                        className="hover:text-destructive"
                      >
                        <RiCloseLine className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <SheetFooter className="border-t px-4 py-4 sm:px-6">
        <Button onClick={handleSubmit} disabled={!canSubmit}>
          {editing ? "Simpan Perubahan" : "Buat Tiket"}
        </Button>
        <Button variant="outline" onClick={onClose}>
          Batal
        </Button>
      </SheetFooter>
    </>
  )
}

/** Create (ticket = null) or edit sheet. Saving is local state only: prototype behaviour. */
export function TicketFormSheet({
  open,
  onOpenChange,
  ticket,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  ticket: Ticket | null
  onSubmit: (draft: TicketDraft) => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="gap-0 bg-card p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <SheetHeader className="border-b px-4 py-4 sm:px-6">
          <SheetTitle>{ticket ? `Edit Tiket ${ticket.id}` : "Buat Tiket Baru"}</SheetTitle>
          <SheetDescription>
            {ticket ? "Ubah detail tiket." : "Isi detail masalah. Kolom bertanda * wajib diisi."}
          </SheetDescription>
        </SheetHeader>
        {open && (
          <TicketForm
            key={ticket?.id ?? "new"}
            ticket={ticket}
            onSubmit={(draft) => {
              onSubmit(draft)
              onOpenChange(false)
            }}
            onClose={() => onOpenChange(false)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
