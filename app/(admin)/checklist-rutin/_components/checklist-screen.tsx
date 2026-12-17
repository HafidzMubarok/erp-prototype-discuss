"use client"

import { useState } from "react"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProtoToaster } from "@/app/(admin)/_p4/proto-toast"
import {
  CHECKLIST_FREQUENCIES,
  checklistCategories,
  checklistTasks,
  type ChecklistCategory,
  type ChecklistTask,
} from "@/lib/mock/checklist"
import { FrequencyPanel } from "./frequency-panel"
import { ManageCategoriesDialog } from "./manage-categories-dialog"

/** Checklist Rutin: the team's recurring operational checklist, one tab per renewal period. */
export function ChecklistScreen() {
  // Prototype behaviour: tasks and categories live in local state and reset on reload.
  const [tasks, setTasks] = useState<ChecklistTask[]>(checklistTasks)
  const [categories, setCategories] = useState<ChecklistCategory[]>(checklistCategories)
  const [manageOpen, setManageOpen] = useState(false)

  return (
    <PageContainer>
      <PageHeader title="Checklist Rutin" description="Daftar pekerjaan rutin tim operasional, diperbarui setiap periode." />
      <Tabs defaultValue="daily" className="min-w-0">
        <div className="max-w-full overflow-x-auto">
          <TabsList>
            {CHECKLIST_FREQUENCIES.map((f) => (
              <TabsTrigger key={f.value} value={f.value}>
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {CHECKLIST_FREQUENCIES.map((f) => (
          <TabsContent key={f.value} value={f.value} className="mt-2">
            <FrequencyPanel
              frequency={f.value}
              tasks={tasks}
              setTasks={setTasks}
              categories={categories}
              onManageCategories={() => setManageOpen(true)}
            />
          </TabsContent>
        ))}
      </Tabs>
      <ManageCategoriesDialog
        open={manageOpen}
        onOpenChange={setManageOpen}
        categories={categories}
        setCategories={setCategories}
        tasks={tasks}
      />
      <ProtoToaster />
    </PageContainer>
  )
}
