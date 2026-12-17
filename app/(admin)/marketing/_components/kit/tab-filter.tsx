"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

export type TabOption = { key: string; label: string; count?: number }

/**
 * Pill tabs with a count, used as the status filters of the lists. Scrolls horizontally inside
 * its own row when it does not fit (so the page never scrolls sideways on a phone).
 */
export function TabFilter({
  options,
  value,
  onChange,
  label,
}: {
  options: TabOption[]
  value: string
  onChange: (key: string) => void
  label: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  // A filter opened from a link (e.g. `?historyAction=kosong`) may sit past the visible edge.
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView({ inline: "nearest", block: "nearest" })
  }, [value])

  return (
    <div ref={ref} role="group" aria-label={label} className="-mx-1 flex max-w-full gap-1.5 overflow-x-auto px-1 pb-1">
      {options.map((option) => {
        const active = option.key === value
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.key)}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-muted",
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs tabular-nums",
                  active ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground",
                )}
              >
                {option.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
