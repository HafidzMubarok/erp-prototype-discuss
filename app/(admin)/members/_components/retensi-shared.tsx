"use client"

import { Badge } from "@/components/ui/badge"
import { HISTORY_ACTIONS } from "@/lib/mock/retensi"
import { InlineSelect } from "./member-ui"

export const RETENSI_TABS = [
  { href: "/members/retensi/active", label: "Member Aktif" },
  { href: "/members/retensi/trial", label: "Trial" },
]

const ACTION_OPTIONS = HISTORY_ACTIONS.map((a) => ({ key: a.key, label: a.label }))

/** Select for a history/next action; edits stay in local state (prototype). */
export function ActionSelect({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return <InlineSelect value={value} options={ACTION_OPTIONS} onChange={onChange} placeholder={label} className="min-w-40" />
}

/** Read-only action as a badge, "-" when empty. */
export function ActionBadge({ value }: { value: string }) {
  const action = HISTORY_ACTIONS.find((a) => a.key === value)
  return action ? <Badge variant="secondary">{action.label}</Badge> : <span className="text-muted-foreground">-</span>
}
