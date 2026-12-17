"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

export type SelectOption = { value: string; label: string }

/**
 * Select over a plain list of options. `value=""` shows the placeholder. Wraps the shadcn Select
 * so the trigger shows the option label (not the raw key).
 */
export function OptionSelect({
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  className,
  size,
  id,
  disabled,
}: {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  ariaLabel?: string
  className?: string
  size?: "sm" | "default"
  id?: string
  disabled?: boolean
}) {
  return (
    <Select
      items={options}
      value={value || null}
      disabled={disabled}
      onValueChange={(next) => onChange((next as string | null) ?? "")}
    >
      <SelectTrigger id={id} size={size} aria-label={ariaLabel} className={cn("bg-card", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
