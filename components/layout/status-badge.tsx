import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

/**
 * The only place green / yellow / red appear in the UI. Use it for statuses (aktif, overdue,
 * lunas, ...), never for decoration.
 */
export type StatusTone = "success" | "warning" | "danger" | "neutral"

const toneClass: Record<StatusTone, string> = {
  success: "border-success/25 bg-success/10 text-success",
  warning: "border-warning/25 bg-warning/10 text-warning",
  danger: "border-destructive/25 bg-destructive/10 text-destructive",
  neutral: "border-border bg-muted text-muted-foreground",
}

export function StatusBadge({ tone, children, className }: { tone: StatusTone; children: React.ReactNode; className?: string }) {
  return (
    <Badge variant="outline" className={cn(toneClass[tone], className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {children}
    </Badge>
  )
}
