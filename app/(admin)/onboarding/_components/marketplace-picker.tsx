"use client"

import { RiArrowDownSLine } from "@remixicon/react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { marketplaceOptions, type OnboardingMarketplace } from "@/lib/mock/onboarding"

/** Multi-select of marketplaces for one row (popover with checkboxes). */
export function MarketplacePicker({
  value,
  onChange,
}: {
  value: OnboardingMarketplace[]
  onChange: (next: OnboardingMarketplace[]) => void
}) {
  const label = value.length === 0 ? "Pilih marketplace..." : value.map((v) => marketplaceOptions.find((o) => o.key === v)?.label ?? v).join(", ")
  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="outline" size="sm" className="w-48 justify-between bg-card font-normal" aria-label="Pilih marketplace" />}
      >
        <span className="truncate">{label}</span>
        <RiArrowDownSLine className="text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-52 gap-1 p-2">
        {marketplaceOptions.map((o) => (
          <label key={o.key} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted">
            <Checkbox
              checked={value.includes(o.key)}
              onCheckedChange={(c) => onChange(c ? [...value, o.key] : value.filter((v) => v !== o.key))}
            />
            {o.label}
          </label>
        ))}
      </PopoverContent>
    </Popover>
  )
}
