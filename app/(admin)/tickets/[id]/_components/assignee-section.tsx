"use client"

import { RiCloseLine } from "@remixicon/react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { getTicketAdmin, ticketAdmins } from "@/lib/mock/tickets"
import { OptionSelect } from "../../_components/option-select"

export function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
}

export function AssigneeSection({
  assigneeIds,
  onAdd,
  onRemove,
}: {
  assigneeIds: string[]
  onAdd: (adminId: string) => void
  onRemove: (adminId: string) => void
}) {
  const available = ticketAdmins.filter((a) => !assigneeIds.includes(a.id))
  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-sm font-medium">Assignee</h4>
      {assigneeIds.length === 0 ? (
        <p className="text-sm text-muted-foreground">Belum ada assignee.</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {assigneeIds.map((id) => {
            const admin = getTicketAdmin(id)
            if (!admin) return null
            return (
              <div key={id} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Avatar size="sm">
                    <AvatarFallback>{initials(admin.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm leading-tight font-medium">{admin.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{admin.email}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                  aria-label={`Hapus assignee ${admin.name}`}
                  onClick={() => onRemove(id)}
                >
                  <RiCloseLine />
                </Button>
              </div>
            )
          })}
        </div>
      )}
      {available.length > 0 && (
        <OptionSelect
          options={available.map((a) => ({ value: a.id, label: a.name }))}
          value={null}
          onChange={onAdd}
          placeholder="Tambah assignee..."
          ariaLabel="Tambah assignee"
          className="w-full"
        />
      )}
    </div>
  )
}
