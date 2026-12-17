"use client"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatNumber } from "@/lib/format"

/** Tab strip with a count per option; scrolls sideways inside itself on narrow screens. */
export function CountTabs({
  options,
  counts,
  value,
  onChange,
}: {
  options: { key: string; label: string }[]
  counts: Record<string, number>
  value: string
  onChange: (key: string) => void
}) {
  return (
    <div className="max-w-full overflow-x-auto">
      <Tabs value={value} onValueChange={onChange}>
        <TabsList>
          {options.map((o) => (
            <TabsTrigger key={o.key} value={o.key} className="gap-1.5 px-2.5">
              {o.label}
              <span className="text-xs text-muted-foreground tabular-nums">{formatNumber(counts[o.key] ?? 0)}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}
