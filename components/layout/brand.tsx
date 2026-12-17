import { RiStackLine } from "@remixicon/react"

import { cn } from "@/lib/utils"

/** Invented product name and mark. See docs/naming.md. */
export const APP_NAME = "Sentra Admin"

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg bg-highlight text-highlight-foreground",
        className,
      )}
    >
      <RiStackLine className="size-4" />
    </span>
  )
}
