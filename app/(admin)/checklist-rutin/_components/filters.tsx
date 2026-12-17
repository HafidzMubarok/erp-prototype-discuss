"use client"

import { RiArchiveLine } from "@remixicon/react"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import type { ChecklistCategory, ChecklistUser } from "@/lib/mock/checklist"
import { UserAvatar } from "./user-avatar"

export const ALL = "all"
export const NONE = "none"

export function matchesCategory(categoryId: string | null, filter: string) {
  if (filter === ALL) return true
  if (filter === NONE) return categoryId === null
  return categoryId === filter
}

export function matchesUsers(ids: string[], filter: string) {
  if (filter === ALL) return true
  if (filter === NONE) return ids.length === 0
  return ids.includes(filter)
}

export function matchesChecker(checkerId: string | null, filter: string) {
  if (filter === ALL) return true
  if (filter === NONE) return checkerId === null
  return checkerId === filter
}

export function CategoryFilter({
  value,
  onChange,
  categories,
  includeArchived,
}: {
  value: string
  onChange: (value: string) => void
  categories: ChecklistCategory[]
  includeArchived?: boolean
}) {
  const active = categories.filter((c) => !c.archived)
  const archived = includeArchived ? categories.filter((c) => c.archived) : []
  const items = [
    { value: ALL, label: "Semua kategori" },
    ...active.map((c) => ({ value: c.id, label: c.name })),
    { value: NONE, label: "Tanpa kategori" },
    ...archived.map((c) => ({ value: c.id, label: c.name })),
  ]
  return (
    <Select items={items} value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger className="w-full bg-card md:w-56" aria-label="Filter kategori">
        <SelectValue placeholder="Semua kategori" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>Semua kategori</SelectItem>
        {active.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.name}
          </SelectItem>
        ))}
        <SelectItem value={NONE}>Tanpa kategori</SelectItem>
        {archived.length > 0 && (
          <>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>Diarsipkan</SelectLabel>
              {archived.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </>
        )}
      </SelectContent>
    </Select>
  )
}

/** A task's category in a table cell; an archived one is muted with an archive icon and a tooltip. */
export function CategoryBadge({ category }: { category: ChecklistCategory | null }) {
  if (!category) return <span className="text-muted-foreground">-</span>
  if (!category.archived) return <Badge variant="outline" className="font-normal">{category.name}</Badge>
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<span className="inline-flex" />}>
          <Badge variant="outline" className="gap-1 font-normal text-muted-foreground">
            <RiArchiveLine className="size-3" />
            {category.name}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>Kategori sudah diarsipkan</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export function UserFilter({
  value,
  onChange,
  users,
  ariaLabel,
  allLabel,
  noneLabel,
}: {
  value: string
  onChange: (value: string) => void
  users: ChecklistUser[]
  ariaLabel: string
  allLabel: string
  noneLabel: string
}) {
  const items = [
    { value: ALL, label: allLabel },
    { value: NONE, label: noneLabel },
    ...users.map((u) => ({ value: u.id, label: u.name })),
  ]
  return (
    <Select items={items} value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger className="w-full bg-card md:w-52" aria-label={ariaLabel}>
        <SelectValue placeholder={allLabel} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        <SelectItem value={NONE}>{noneLabel}</SelectItem>
        <SelectSeparator />
        {users.map((u) => (
          <SelectItem key={u.id} value={u.id}>
            <span className="flex items-center gap-2">
              <UserAvatar user={u} />
              <span className="truncate">{u.name}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
