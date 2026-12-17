"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export type Option = { value: string; label: string }

/** Thin wrapper over the shadcn Select for a list of `{ value, label }` options. */
export function OptionSelect({
  options,
  value,
  onChange,
  placeholder,
  ariaLabel,
  size = "default",
  disabled,
  className,
}: {
  options: Option[]
  value: string | null
  onChange: (value: string) => void
  placeholder?: string
  ariaLabel?: string
  size?: "sm" | "default"
  disabled?: boolean
  className?: string
}) {
  return (
    <Select items={options} value={value} onValueChange={(next) => next && onChange(next)} disabled={disabled}>
      <SelectTrigger size={size} className={className ?? "w-full bg-card"} aria-label={ariaLabel}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
