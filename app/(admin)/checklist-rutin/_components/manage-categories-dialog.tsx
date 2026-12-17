"use client"

import { useState } from "react"
import {
  RiAddLine,
  RiArchiveLine,
  RiArrowGoBackLine,
  RiCheckLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiPencilLine,
} from "@remixicon/react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { protoToast } from "@/app/(admin)/_p4/proto-toast"
import type { ChecklistCategory, ChecklistTask } from "@/lib/mock/checklist"

type View = "active" | "archived"

/**
 * "Kelola Kategori": add, rename, archive, restore and delete categories. A category that was ever used can
 * only be archived; one used by active checklists can't be archived until they move.
 * Prototype behaviour: changes live in the screen's local state only.
 */
export function ManageCategoriesDialog({
  open,
  onOpenChange,
  categories,
  setCategories,
  tasks,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: ChecklistCategory[]
  setCategories: React.Dispatch<React.SetStateAction<ChecklistCategory[]>>
  tasks: ChecklistTask[]
}) {
  const [view, setView] = useState<View>("active")
  const [newName, setNewName] = useState("")
  const shown = categories.filter((c) => (view === "active" ? !c.archived : c.archived))
  const archivedCount = categories.filter((c) => c.archived).length
  const activeCount = (id: string) => tasks.filter((t) => t.isActive && t.categoryId === id).length

  const create = () => {
    const name = newName.trim()
    if (!name) return
    setCategories((prev) => [...prev, { id: `c-new-${prev.length + 1}`, name, archived: false, inUse: false }])
    setNewName("")
    protoToast("Kategori ditambahkan")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Kelola Kategori</DialogTitle>
          <DialogDescription>
            Kategori berlaku untuk semua checklist harian sampai tahunan. Kategori yang pernah dipakai diarsipkan, bukan
            dihapus, agar log periode lama tetap bisa difilter.
          </DialogDescription>
        </DialogHeader>

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            create()
          }}
        >
          <Input
            value={newName}
            maxLength={60}
            placeholder="Nama kategori baru, contoh: Gudang"
            aria-label="Nama kategori baru"
            onChange={(e) => setNewName(e.target.value)}
          />
          <Button type="submit" disabled={!newName.trim()}>
            <RiAddLine />
            Tambah
          </Button>
        </form>

        <Tabs value={view} onValueChange={(v) => setView(v as View)}>
          <TabsList>
            <TabsTrigger value="active">Aktif</TabsTrigger>
            <TabsTrigger value="archived">Diarsipkan{archivedCount > 0 ? ` (${archivedCount})` : ""}</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="max-h-80 overflow-y-auto rounded-lg border">
          {shown.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">
              {view === "active" ? "Belum ada kategori. Tambahkan dari kolom di atas." : "Tidak ada kategori yang diarsipkan."}
            </p>
          ) : (
            <ul className="divide-y">
              {shown.map((c) => (
                <CategoryRow
                  key={c.id}
                  category={c}
                  activeCount={activeCount(c.id)}
                  onChange={(patch) => setCategories((prev) => prev.map((x) => (x.id === c.id ? { ...x, ...patch } : x)))}
                  onDelete={() => {
                    setCategories((prev) => prev.filter((x) => x.id !== c.id))
                    protoToast("Kategori dihapus")
                  }}
                />
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function CategoryRow({
  category,
  activeCount,
  onChange,
  onDelete,
}: {
  category: ChecklistCategory
  activeCount: number
  onChange: (patch: Partial<ChecklistCategory>) => void
  onDelete: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(category.name)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const saveName = () => {
    const next = name.trim()
    if (next && next !== category.name) {
      onChange({ name: next })
      protoToast("Nama kategori diperbarui")
    } else setName(category.name)
    setEditing(false)
  }

  const usage =
    activeCount > 0 ? `${activeCount} checklist aktif` : category.inUse ? "Tidak ada checklist aktif" : "Belum pernah dipakai"

  return (
    <li className="flex flex-wrap items-center gap-2 px-3 py-2">
      {editing ? (
        <form
          className="flex min-w-0 flex-1 items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault()
            saveName()
          }}
        >
          <Input
            value={name}
            maxLength={60}
            autoFocus
            className="h-8"
            aria-label="Nama kategori"
            onChange={(e) => setName(e.target.value)}
          />
          <Button type="submit" variant="ghost" size="icon-sm" aria-label="Simpan nama">
            <RiCheckLine />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Batal ganti nama"
            onClick={() => {
              setName(category.name)
              setEditing(false)
            }}
          >
            <RiCloseLine />
          </Button>
        </form>
      ) : (
        <div className="flex min-w-0 flex-1 flex-col">
          <span className={category.archived ? "truncate text-muted-foreground" : "truncate font-medium"}>{category.name}</span>
          <span className="text-xs text-muted-foreground">{usage}</span>
        </div>
      )}

      {!editing &&
        (confirmDelete ? (
          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">Hapus?</span>
            <Button variant="destructive" size="sm" onClick={onDelete}>
              Ya, hapus
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
              Batal
            </Button>
          </div>
        ) : (
          <TooltipProvider>
            <div className="flex items-center gap-1">
              {category.archived ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onChange({ archived: false })
                    protoToast("Kategori dipulihkan")
                  }}
                >
                  <RiArrowGoBackLine />
                  Pulihkan
                </Button>
              ) : (
                <>
                  <IconAction label="Ganti nama" onClick={() => setEditing(true)}>
                    <RiPencilLine />
                  </IconAction>
                  <IconAction
                    label={activeCount > 0 ? "Pindahkan checklist aktifnya dulu sebelum diarsipkan" : "Arsipkan"}
                    disabled={activeCount > 0}
                    onClick={() => {
                      onChange({ archived: true })
                      protoToast("Kategori diarsipkan")
                    }}
                  >
                    <RiArchiveLine />
                  </IconAction>
                </>
              )}
              {!category.inUse && (
                <IconAction label="Hapus" destructive onClick={() => setConfirmDelete(true)}>
                  <RiDeleteBinLine />
                </IconAction>
              )}
            </div>
          </TooltipProvider>
        ))}
    </li>
  )
}

/** Icon button with its label as tooltip; the tooltip still shows when disabled, so it can say why. */
function IconAction({
  label,
  disabled,
  destructive,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  destructive?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="inline-flex" />}>
        <Button
          variant="ghost"
          size="icon-sm"
          className={destructive ? "text-destructive hover:text-destructive" : undefined}
          disabled={disabled}
          aria-label={label}
          onClick={onClick}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
