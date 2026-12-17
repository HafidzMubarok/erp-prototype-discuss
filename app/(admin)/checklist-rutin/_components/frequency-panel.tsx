"use client"

import { useState } from "react"
import {
  RiAddLine,
  RiArchiveLine,
  RiCloseLine,
  RiHistoryLine,
  RiListCheck2,
  RiPriceTag3Line,
} from "@remixicon/react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { protoToast } from "@/app/(admin)/_p4/proto-toast"
import { MOCK_NOW } from "@/lib/mock/clock"
import {
  checklistUsers,
  currentPeriodLabel,
  getLogRows,
  logPeriods,
  type ChecklistCategory,
  type ChecklistFrequency,
  type ChecklistTask,
} from "@/lib/mock/checklist"
import { ALL, CategoryFilter, UserFilter, matchesCategory, matchesChecker, matchesUsers } from "./filters"
import { DeactivateTaskDialog } from "./deactivate-task-dialog"
import { InactiveTaskTable } from "./inactive-task-table"
import { TaskFormDialog, type TaskFormValues } from "./task-form-dialog"
import { TaskTable, type TableTask } from "./task-table"

type View = "current" | "log" | "inactive"
type Filters = { category: string; assignee: string; checkedBy: string }
const DEFAULT_FILTERS: Filters = { category: ALL, assignee: ALL, checkedBy: ALL }

/** The signed-in admin ticks tasks in the prototype (Rina Kartika, see lib/mock/admin.ts). */
const CURRENT_USER_ID = "u1"

/**
 * One frequency of Checklist Rutin: the current period's list (create, edit, tick), the read-only log of past
 * periods, and the deactivated tasks with reactivation. Prototype behaviour: all edits stay in local state.
 */
export function FrequencyPanel({
  frequency,
  tasks,
  setTasks,
  categories,
  onManageCategories,
}: {
  frequency: ChecklistFrequency
  tasks: ChecklistTask[]
  setTasks: React.Dispatch<React.SetStateAction<ChecklistTask[]>>
  categories: ChecklistCategory[]
  onManageCategories: () => void
}) {
  const [view, setView] = useState<View>("current")
  const [filters, setFilters] = useState<Record<View, Filters>>({
    current: DEFAULT_FILTERS,
    log: DEFAULT_FILTERS,
    inactive: DEFAULT_FILTERS,
  })
  const [logPeriod, setLogPeriod] = useState(logPeriods[frequency][0].id)
  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<TableTask | null>(null)
  const [deactivateTarget, setDeactivateTarget] = useState<TableTask | null>(null)

  const f = filters[view]
  const setFilter = (key: keyof Filters) => (value: string) =>
    setFilters((prev) => ({ ...prev, [view]: { ...prev[view], [key]: value } }))
  const isFiltered = f.category !== ALL || f.assignee !== ALL || f.checkedBy !== ALL

  const pass = (row: { categoryId: string | null; assigneeIds: string[]; check?: { checkedById: string } | null }) =>
    matchesCategory(row.categoryId, f.category) &&
    matchesUsers(row.assigneeIds, f.assignee) &&
    matchesChecker(row.check?.checkedById ?? null, f.checkedBy)

  const mine = tasks.filter((t) => t.frequency === frequency)
  const activeAll = mine.filter((t) => t.isActive)
  const current = activeAll.filter(pass)
  const done = current.filter((t) => t.check).length
  const inactive = mine.filter((t) => !t.isActive).filter(pass)
  const logAll = getLogRows(frequency, logPeriod)
  const logRows = logAll.filter(pass)

  const patch = (id: string, change: Partial<ChecklistTask>) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...change } : t)))

  const toggle = (task: TableTask, checked: boolean) => {
    patch(task.id, { check: checked ? { checkedAt: MOCK_NOW.toISOString(), checkedById: CURRENT_USER_ID } : null })
    protoToast(checked ? "Checklist ditandai selesai" : "Centang dibatalkan")
  }

  const create = (values: TaskFormValues) => {
    setTasks((prev) => [
      ...prev,
      { id: `t-new-${prev.length + 1}`, frequency, ...values, isActive: true, check: null },
    ])
    setCreateOpen(false)
    protoToast("Checklist ditambahkan")
  }

  const deactivate = (id: string) => {
    patch(id, { isActive: false, deactivatedAt: MOCK_NOW.toISOString(), deactivatedById: CURRENT_USER_ID, check: null })
    protoToast("Checklist dinonaktifkan")
  }

  const filterBar = (
    <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:flex-wrap md:items-center">
      <CategoryFilter value={f.category} onChange={setFilter("category")} categories={categories} includeArchived={view !== "current"} />
      <UserFilter
        value={f.assignee}
        onChange={setFilter("assignee")}
        users={checklistUsers}
        ariaLabel="Filter assignee"
        allLabel="Semua assignee"
        noneLabel="Tanpa assignee"
      />
      {view !== "inactive" && (
        <UserFilter
          value={f.checkedBy}
          onChange={setFilter("checkedBy")}
          users={checklistUsers}
          ariaLabel="Filter dicentang oleh"
          allLabel="Semua pencentang"
          noneLabel="Belum dicentang"
        />
      )}
      {isFiltered && (
        <Button variant="ghost" onClick={() => setFilters((prev) => ({ ...prev, [view]: DEFAULT_FILTERS }))}>
          <RiCloseLine />
          Reset
        </Button>
      )}
    </div>
  )

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="max-w-full overflow-x-auto">
          <Tabs value={view} onValueChange={(v) => setView(v as View)}>
            <TabsList>
              <TabsTrigger value="current">
                <RiListCheck2 />
                Periode ini
              </TabsTrigger>
              <TabsTrigger value="log">
                <RiHistoryLine />
                Log
              </TabsTrigger>
              <TabsTrigger value="inactive">
                <RiArchiveLine />
                Nonaktif
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <Button variant="outline" onClick={onManageCategories}>
            <RiPriceTag3Line />
            Kelola Kategori
          </Button>
          {view === "current" && (
            <Button onClick={() => setCreateOpen(true)}>
              <RiAddLine />
              Tambah Checklist
            </Button>
          )}
        </div>
      </div>

      {view === "current" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-medium">{currentPeriodLabel[frequency]}</span>
              <span className="text-sm text-muted-foreground">
                {done} dari {current.length} selesai
              </span>
            </div>
            {filterBar}
          </div>
          <TaskTable
            tasks={current}
            categories={categories}
            onToggle={toggle}
            onEdit={setEditTarget}
            onDeactivate={setDeactivateTarget}
          />
        </>
      )}

      {view === "inactive" && (
        <>
          <div className="flex md:justify-end">{filterBar}</div>
          <InactiveTaskTable
            tasks={inactive}
            categories={categories}
            onReactivate={(t) => {
              patch(t.id, { isActive: true, check: null, deactivatedAt: undefined, deactivatedById: undefined })
              protoToast("Checklist diaktifkan kembali")
            }}
          />
        </>
      )}

      {view === "log" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full flex-wrap items-center gap-3 md:w-auto">
              <Select
                items={logPeriods[frequency].map((p) => ({ value: p.id, label: p.label }))}
                value={logPeriod}
                onValueChange={(v) => v && setLogPeriod(v)}
              >
                <SelectTrigger className="w-full bg-card md:w-72" aria-label="Pilih periode">
                  <SelectValue placeholder="Pilih periode" />
                </SelectTrigger>
                <SelectContent>
                  {logPeriods[frequency].map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-sm text-muted-foreground">
                {logRows.filter((t) => t.check).length} dari {logRows.length} selesai
              </span>
            </div>
            {filterBar}
          </div>
          <TaskTable tasks={logRows} categories={categories} readOnly />
        </>
      )}

      {createOpen && (
        <TaskFormDialog
          frequency={frequency}
          categories={categories}
          open
          onOpenChange={setCreateOpen}
          onSave={create}
        />
      )}
      {editTarget && (
        <TaskFormDialog
          key={editTarget.id}
          frequency={frequency}
          task={editTarget}
          categories={categories}
          open
          onOpenChange={(open) => !open && setEditTarget(null)}
          onSave={(values) => {
            patch(editTarget.id, values)
            setEditTarget(null)
            protoToast("Checklist diperbarui")
          }}
          onDeactivate={() => {
            deactivate(editTarget.id)
            setEditTarget(null)
          }}
        />
      )}
      <DeactivateTaskDialog
        taskName={deactivateTarget?.name ?? ""}
        open={!!deactivateTarget}
        onOpenChange={(open) => !open && setDeactivateTarget(null)}
        onConfirm={() => deactivateTarget && deactivate(deactivateTarget.id)}
      />
    </div>
  )
}
