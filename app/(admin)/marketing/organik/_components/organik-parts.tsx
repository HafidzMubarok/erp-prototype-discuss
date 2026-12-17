"use client"

import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import { Badge } from "@/components/ui/badge"
import {
  CONTENT_FORMATS,
  CONTENT_STATUSES,
  SOCIAL_PLATFORMS,
  TEAM,
  type ContentItem,
  type ContentStatus,
  type SocialAccount,
  type SocialPlatform,
} from "@/lib/mock/marketing"

const STATUS_TONE: Record<ContentStatus, StatusTone> = {
  idea: "neutral",
  draft: "warning",
  scheduled: "neutral",
  published: "success",
  cancelled: "danger",
}

export const statusOptions = CONTENT_STATUSES.map((s) => ({ value: s.value, label: s.label }))
export const formatOptions = CONTENT_FORMATS.map((f) => ({ value: f.value, label: f.label }))
export const picOptions = TEAM.map((t) => ({ value: t.email, label: t.name }))

export const statusLabel = (s: string) => CONTENT_STATUSES.find((x) => x.value === s)?.label ?? s
export const formatLabel = (f: string) => CONTENT_FORMATS.find((x) => x.value === f)?.label ?? f
export const platformLabel = (p: SocialPlatform) => SOCIAL_PLATFORMS.find((x) => x.value === p)?.label ?? p
export const platformShort = (p: SocialPlatform) => SOCIAL_PLATFORMS.find((x) => x.value === p)?.short ?? p
export const picName = (email: string | null) => TEAM.find((t) => t.email === email)?.name ?? null

export function ContentStatusBadge({ status }: { status: ContentStatus }) {
  return <StatusBadge tone={STATUS_TONE[status]}>{statusLabel(status)}</StatusBadge>
}

/** Small platform tag ("IG", "TT", ...) shown on the "Semua" calendar and lists. */
export function PlatformTag({ platform }: { platform: SocialPlatform }) {
  return (
    <Badge variant="secondary" className="h-4 px-1.5 text-[10px]" title={platformLabel(platform)}>
      {platformShort(platform)}
    </Badge>
  )
}

/** Platform of the account a content item belongs to. */
export function platformOf(item: ContentItem, accounts: SocialAccount[]): SocialPlatform {
  return accounts.find((a) => a.id === item.accountId)?.platform ?? "instagram"
}

/** Calendar day (`YYYY-MM-DD`) of a schedule (written in Jakarta time). */
export const scheduledDay = (item: ContentItem) => item.scheduledAt?.slice(0, 10) ?? null

/** Converts a `datetime-local` value to the stored instant (Jakarta time). */
export const toScheduledAt = (local: string) => (local ? `${local}:00+07:00` : null)
export const toLocalInput = (scheduledAt: string | null) => scheduledAt?.slice(0, 16) ?? ""
