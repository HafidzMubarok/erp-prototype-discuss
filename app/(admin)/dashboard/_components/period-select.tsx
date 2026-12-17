"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { periodOptions, type PeriodKey } from "@/lib/mock/dashboard"

/**
 * Preset date-range filter. The source back-office uses a date-range picker with presets; the
 * prototype offers the presets only.
 */
export function PeriodSelect({
  prefix,
  value,
  onChange,
}: {
  prefix: string
  value: PeriodKey
  onChange: (value: PeriodKey) => void
}) {
  return (
    <Select items={periodOptions} value={value} onValueChange={(next) => next && onChange(next as PeriodKey)}>
      <SelectTrigger size="sm" className="bg-card text-xs" aria-label={`Filter ${prefix.toLowerCase()}`}>
        <span className="text-muted-foreground">{prefix}:</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {periodOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
