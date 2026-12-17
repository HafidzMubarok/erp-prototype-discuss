"use client"

import { RiMore2Fill, RiPencilLine, RiShutDownLine } from "@remixicon/react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDateTime } from "@/lib/format"
import { checklistCategories, checklistUsers, type ChecklistCheck, type ChecklistCategory, type ChecklistUser } from "@/lib/mock/checklist"
import { CategoryBadge } from "./filters"
import { AssigneeAvatars } from "./user-avatar"

export type TableTask = {
  id: string
  name: string
  categoryId: string | null
  assigneeIds: string[]
  check: ChecklistCheck | null
}

export const userById = (id: string): ChecklistUser | undefined => checklistUsers.find((u) => u.id === id)
export const categoryById = (id: string | null): ChecklistCategory | null =>
  id ? (checklistCategories.find((c) => c.id === id) ?? null) : null

export function resolveUsers(ids: string[]): ChecklistUser[] {
  return ids.flatMap((id) => userById(id) ?? [])
}

/**
 * Task list of one period: done checkbox, name, category, assignees, who ticked it and, outside the log,
 * the row actions. Scrolls horizontally inside its card on narrow screens.
 */
export function TaskTable({
  tasks,
  readOnly,
  categories,
  onToggle,
  onEdit,
  onDeactivate,
}: {
  tasks: TableTask[]
  readOnly?: boolean
  categories: ChecklistCategory[]
  onToggle?: (task: TableTask, checked: boolean) => void
  onEdit?: (task: TableTask) => void
  onDeactivate?: (task: TableTask) => void
}) {
  const colSpan = readOnly ? 5 : 6
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <Table className="min-w-[760px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">Selesai</TableHead>
            <TableHead>Nama Checklist</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead>Assignee</TableHead>
            <TableHead>Dicentang oleh</TableHead>
            {!readOnly && <TableHead className="w-12" />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.length === 0 && (
            <TableRow>
              <TableCell colSpan={colSpan} className="h-24 text-center text-muted-foreground">
                Tidak ada checklist yang cocok.
              </TableCell>
            </TableRow>
          )}
          {tasks.map((task) => {
            const category = categories.find((c) => c.id === task.categoryId) ?? categoryById(task.categoryId)
            const checker = task.check ? userById(task.check.checkedById) : null
            return (
              <TableRow key={task.id}>
                <TableCell>
                  <Checkbox
                    checked={!!task.check}
                    disabled={readOnly}
                    onCheckedChange={(value) => onToggle?.(task, value === true)}
                    aria-label={`Tandai ${task.name} selesai`}
                  />
                </TableCell>
                <TableCell className="font-medium whitespace-normal">
                  <span className={task.check ? "text-foreground/50 line-through" : undefined}>{task.name}</span>
                </TableCell>
                <TableCell>
                  <CategoryBadge category={category} />
                </TableCell>
                <TableCell>
                  <AssigneeAvatars users={resolveUsers(task.assigneeIds)} />
                </TableCell>
                <TableCell>
                  {task.check ? (
                    <div className="flex flex-col">
                      <span className="text-sm">{checker?.name ?? "-"}</span>
                      <span className="text-xs text-muted-foreground">{formatDateTime(task.check.checkedAt)} WIB</span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                {!readOnly && (
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={<Button variant="ghost" size="icon-sm" aria-label={`Aksi untuk ${task.name}`} />}
                      >
                        <RiMore2Fill />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit?.(task)}>
                          <RiPencilLine />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onClick={() => onDeactivate?.(task)}>
                          <RiShutDownLine />
                          Nonaktifkan
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
