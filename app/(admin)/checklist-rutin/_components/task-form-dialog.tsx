"use client"

import { useState } from "react"
import { RiCloseLine, RiShutDownLine } from "@remixicon/react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CHECKLIST_FREQUENCIES, checklistUsers, type ChecklistCategory, type ChecklistFrequency } from "@/lib/mock/checklist"
import { NONE } from "./filters"
import type { TableTask } from "./task-table"
import { userById } from "./task-table"
import { UserAvatar } from "./user-avatar"

export type TaskFormValues = { name: string; categoryId: string | null; assigneeIds: string[] }

/**
 * Create or edit a task: name, category and assignees. Editing also offers deactivation. Mount it with a
 * `key` per target so the fields start from that task's values.
 */
export function TaskFormDialog({
  frequency,
  task,
  categories,
  open,
  onOpenChange,
  onSave,
  onDeactivate,
}: {
  frequency: ChecklistFrequency
  task?: TableTask
  categories: ChecklistCategory[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (values: TaskFormValues) => void
  onDeactivate?: () => void
}) {
  const [name, setName] = useState(task?.name ?? "")
  const [assigneeIds, setAssigneeIds] = useState<string[]>(task?.assigneeIds ?? [])
  const [categoryId, setCategoryId] = useState<string>(task?.categoryId ?? NONE)
  const [confirmDeactivate, setConfirmDeactivate] = useState(false)
  const activeCategories = categories.filter((c) => !c.archived)
  const frequencyLabel = CHECKLIST_FREQUENCIES.find((f) => f.value === frequency)?.label.toLowerCase()
  const categoryItems = [{ value: NONE, label: "Tanpa kategori" }, ...activeCategories.map((c) => ({ value: c.id, label: c.name }))]
  const assigneeItems = checklistUsers.filter((u) => !assigneeIds.includes(u.id)).map((u) => ({ value: u.id, label: u.name }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{task ? "Edit Checklist" : "Tambah Checklist"}</DialogTitle>
          <DialogDescription>
            {task
              ? "Perubahan berlaku untuk periode ini. Periode sebelumnya tetap tercatat di log."
              : `Checklist ${frequencyLabel} muncul lagi tanpa centang di setiap periode baru.`}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="checklist-name">
              Nama checklist <span className="text-destructive">*</span>
            </Label>
            <Input
              id="checklist-name"
              value={name}
              maxLength={200}
              placeholder="Contoh: Cek chat member trial"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="checklist-category">Kategori (opsional)</Label>
            <Select items={categoryItems} value={categoryId} onValueChange={(v) => v && setCategoryId(v)}>
              <SelectTrigger id="checklist-category" className="w-full">
                <SelectValue placeholder="Tanpa kategori" />
              </SelectTrigger>
              <SelectContent>
                {categoryItems.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="checklist-assignee">Assignee (opsional)</Label>
            <Select
              items={assigneeItems}
              value={null}
              onValueChange={(v) => v && setAssigneeIds((prev) => [...prev, v])}
            >
              <SelectTrigger id="checklist-assignee" className="w-full" disabled={assigneeItems.length === 0}>
                <SelectValue placeholder="Pilih assignee..." />
              </SelectTrigger>
              <SelectContent>
                {checklistUsers
                  .filter((u) => !assigneeIds.includes(u.id))
                  .map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      <span className="flex items-center gap-2">
                        <UserAvatar user={u} />
                        {u.name}
                      </span>
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {assigneeIds.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1.5">
                {assigneeIds.map((id) => {
                  const u = userById(id)
                  if (!u) return null
                  return (
                    <Badge key={id} variant="outline" className="h-6 gap-1.5 pr-1">
                      <UserAvatar user={u} />
                      {u.name}
                      <button
                        type="button"
                        aria-label={`Hapus ${u.name}`}
                        className="ml-0.5 cursor-pointer text-muted-foreground hover:text-foreground"
                        onClick={() => setAssigneeIds((prev) => prev.filter((p) => p !== id))}
                      >
                        <RiCloseLine className="size-3" />
                      </button>
                    </Badge>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="sm:justify-between">
          {task ? (
            confirmDeactivate ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">Nonaktifkan checklist ini?</span>
                <Button variant="destructive" size="sm" onClick={onDeactivate}>
                  Ya, nonaktifkan
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmDeactivate(false)}>
                  Batal
                </Button>
              </div>
            ) : (
              <Button variant="destructive" onClick={() => setConfirmDeactivate(true)}>
                <RiShutDownLine />
                Nonaktifkan
              </Button>
            )
          ) : (
            <span />
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button
              disabled={!name.trim()}
              onClick={() =>
                onSave({ name: name.trim(), assigneeIds, categoryId: categoryId === NONE ? null : categoryId })
              }
            >
              Simpan
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
