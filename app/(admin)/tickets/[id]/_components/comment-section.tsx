"use client"

import { useState } from "react"
import { RiCheckLine, RiCloseLine, RiDeleteBinLine, RiEditLine } from "@remixicon/react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { formatRelativeTime } from "@/lib/format"
import { CURRENT_ADMIN_ID, type TicketComment } from "@/lib/mock/tickets"

export function CommentSection({
  comments,
  onAdd,
  onUpdate,
  onDelete,
}: {
  comments: TicketComment[]
  onAdd: (content: string) => void
  onUpdate: (commentId: string, content: string) => void
  onDelete: (commentId: string) => void
}) {
  const [newContent, setNewContent] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState("")

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold">
        Komentar <span className="font-normal text-muted-foreground">({comments.length})</span>
      </h3>

      <div className="flex flex-col gap-3">
        {comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada komentar.</p>
        ) : (
          comments.map((c) => {
            const own = c.authorAdminId === CURRENT_ADMIN_ID
            const fromMember = c.authorAdminId === null && c.authorName !== "Sistem"
            return (
              <div key={c.id} className="flex flex-col gap-2 rounded-lg border bg-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{c.authorName}</span>
                    {fromMember && (
                      <Badge variant="secondary" className="px-1.5 py-0 text-xs font-normal">
                        Member
                      </Badge>
                    )}
                    <span>·</span>
                    <span>{formatRelativeTime(c.createdAt)}</span>
                    {c.isEdited && (
                      <Badge variant="outline" className="px-1.5 py-0 text-xs font-normal">
                        diedit
                      </Badge>
                    )}
                  </div>
                  {/* Only the admin who wrote a comment edits or deletes it. */}
                  {own && editingId !== c.id && (
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Edit komentar"
                        onClick={() => {
                          setEditingId(c.id)
                          setEditContent(c.content)
                        }}
                      >
                        <RiEditLine />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        className="text-destructive hover:text-destructive"
                        aria-label="Hapus komentar"
                        onClick={() => onDelete(c.id)}
                      >
                        <RiDeleteBinLine />
                      </Button>
                    </div>
                  )}
                </div>
                {editingId === c.id ? (
                  <div className="flex flex-col gap-2">
                    <Textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} rows={3} autoFocus />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        disabled={!editContent.trim()}
                        onClick={() => {
                          onUpdate(c.id, editContent.trim())
                          setEditingId(null)
                        }}
                      >
                        <RiCheckLine />
                        Simpan
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        <RiCloseLine />
                        Batal
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm break-words whitespace-pre-wrap">{c.content}</p>
                )}
              </div>
            )
          })
        )}
      </div>

      <div className="flex flex-col gap-2 border-t pt-4">
        <Textarea
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="Tulis komentar..."
          aria-label="Komentar baru"
          rows={3}
        />
        <div className="flex justify-end">
          <Button
            size="sm"
            disabled={!newContent.trim()}
            onClick={() => {
              onAdd(newContent.trim())
              setNewContent("")
            }}
          >
            Kirim
          </Button>
        </div>
      </div>
    </div>
  )
}
