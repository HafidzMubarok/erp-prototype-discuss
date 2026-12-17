"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

/** Compact select used inside table cells and filter bars. */
export function InlineSelect({
  value,
  options,
  onChange,
  placeholder,
  ariaLabel,
  className,
  renderValue,
}: {
  value: string | null
  options: { key: string; label: string }[]
  onChange: (key: string) => void
  placeholder?: string
  ariaLabel: string
  className?: string
  renderValue?: (key: string) => React.ReactNode
}) {
  return (
    <Select
      items={options.map((o) => ({ value: o.key, label: o.label }))}
      value={value}
      onValueChange={(v) => v && onChange(v)}
    >
      <SelectTrigger size="sm" className={cn("w-full bg-card", className)} aria-label={ariaLabel}>
        <SelectValue placeholder={placeholder}>
          {renderValue ? (v: string | null) => (v ? renderValue(v) : placeholder) : undefined}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.key} value={o.key}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
