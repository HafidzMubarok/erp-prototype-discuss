"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

/** Compact select used by the filter toolbars (a list of `{ value, label }` items). */
export function FilterSelect({
  items,
  value,
  onChange,
  label,
  className,
}: {
  items: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  label: string
  className?: string
}) {
  return (
    <Select items={items} value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger className={cn("w-full bg-card md:w-auto md:min-w-36", className)} aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
