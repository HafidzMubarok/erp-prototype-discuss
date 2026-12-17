"use client"

import { RiArrowGoBackLine } from "@remixicon/react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDateTime } from "@/lib/format"
import type { ChecklistCategory, ChecklistTask } from "@/lib/mock/checklist"
import { CategoryBadge } from "./filters"
import { categoryById, resolveUsers, userById } from "./task-table"
import { AssigneeAvatars } from "./user-avatar"

/** Deactivated tasks with who took each off the list and when, and a button to put it back. */
export function InactiveTaskTable({
  tasks,
  categories,
  onReactivate,
}: {
  tasks: ChecklistTask[]
  categories: ChecklistCategory[]
  onReactivate: (task: ChecklistTask) => void
}) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <Table className="min-w-[760px]">
        <TableHeader>
          <TableRow>
            <TableHead>Nama Checklist</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead>Assignee</TableHead>
            <TableHead>Dinonaktifkan</TableHead>
            <TableHead className="w-44" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                Tidak ada checklist nonaktif.
              </TableCell>
            </TableRow>
          )}
          {tasks.map((task) => (
            <TableRow key={task.id}>
              <TableCell className="font-medium whitespace-normal text-muted-foreground">{task.name}</TableCell>
              <TableCell>
                <CategoryBadge category={categories.find((c) => c.id === task.categoryId) ?? categoryById(task.categoryId)} />
              </TableCell>
              <TableCell>
                <AssigneeAvatars users={resolveUsers(task.assigneeIds)} />
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span className="text-sm">{(task.deactivatedById && userById(task.deactivatedById)?.name) || "-"}</span>
                  {task.deactivatedAt && (
                    <span className="text-xs text-muted-foreground">{formatDateTime(task.deactivatedAt)} WIB</span>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <Button variant="outline" size="sm" onClick={() => onReactivate(task)}>
                  <RiArrowGoBackLine />
                  Aktifkan kembali
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
