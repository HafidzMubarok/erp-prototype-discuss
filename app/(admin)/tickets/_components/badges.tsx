import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import { Badge } from "@/components/ui/badge"
import {
  categoryLabel,
  priorityLabel,
  statusLabel,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/mock/tickets"

const statusTone: Record<TicketStatus, StatusTone> = {
  OPEN: "warning",
  IN_PROGRESS: "neutral",
  PENDING: "neutral",
  RESOLVED: "success",
  CLOSED: "neutral",
}

const priorityTone: Record<TicketPriority, StatusTone> = {
  LOW: "neutral",
  MEDIUM: "neutral",
  HIGH: "warning",
  CRITICAL: "danger",
}

export function TicketStatusBadge({ status, className }: { status: TicketStatus; className?: string }) {
  return (
    <StatusBadge tone={statusTone[status]} className={className}>
      {statusLabel[status]}
    </StatusBadge>
  )
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return <StatusBadge tone={priorityTone[priority]}>{priorityLabel[priority]}</StatusBadge>
}

export function CategoryBadge({ category }: { category: TicketCategory }) {
  return (
    <Badge variant="outline" className="font-normal">
      {categoryLabel[category]}
    </Badge>
  )
}
