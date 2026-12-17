"use client"

import { RiCloseLine } from "@remixicon/react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getTicketMember, memberAppLabel, ticketMemberDirectory } from "@/lib/mock/tickets"
import { OptionSelect } from "../../_components/option-select"

export function MemberSection({
  memberIds,
  onAdd,
  onRemove,
}: {
  memberIds: string[]
  onAdd: (memberId: string) => void
  onRemove: (memberId: string) => void
}) {
  const available = ticketMemberDirectory.filter((m) => !memberIds.includes(m.id))
  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-sm font-medium">Member Terkait</h4>
      {memberIds.length === 0 ? (
        <p className="text-sm text-muted-foreground">Belum ada member terkait.</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {memberIds.map((id) => {
            const m = getTicketMember(id)
            if (!m) return null
            return (
              <div key={id} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-medium">{m.name}</span>
                    <Badge variant="outline" className="shrink-0 px-1 text-xs">
                      {memberAppLabel[m.app]}
                    </Badge>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                  aria-label={`Hapus member ${m.name}`}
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
          options={available.map((m) => ({ value: m.id, label: m.name }))}
          value={null}
          onChange={onAdd}
          placeholder="Tambah member..."
          ariaLabel="Tambah member terkait"
          className="w-full"
        />
      )}
    </div>
  )
}
