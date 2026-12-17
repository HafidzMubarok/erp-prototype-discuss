"use client"

import { useMemo, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { RiAddLine, RiCalendarLine, RiHistoryLine, RiInboxArchiveLine, RiStarFill, RiStarLine } from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { PageHeader } from "@/components/layout/page-header"
import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import { cn } from "@/lib/utils"
import {
  BASE_REASONS,
  HISTORY_ACTIONS,
  NO_ANSWER_REASON,
  TRIAL_STATUS_LABEL,
  type HistoryActionKey,
  type ReasonKey,
  type TrialStatus,
} from "@/lib/mock/trial"
import { OptionSelect } from "../../../marketing/_components/kit/option-select"

// ─── Header + tabs ───────────────────────────────────────────────────────────

const TABS = [
  { href: "/members/trial", label: "Monitoring", icon: RiHistoryLine },
  { href: "/members/trial/arsip", label: "Arsip", icon: RiInboxArchiveLine },
  { href: "/members/trial/kalender", label: "Kalender", icon: RiCalendarLine },
]

/** Title row and the Monitoring / Arsip / Kalender tabs of the Trial section. */
export function TrialHeader({ description }: { description: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <>
      <PageHeader
        title="Trial"
        description={description}
        actions={
          <Link href="/members/trial/create" className={buttonVariants()}>
            <RiAddLine />
            Tambah Member Trial
          </Link>
        }
      />
      <nav aria-label="Bagian Trial" className="-mt-2 flex gap-1.5 overflow-x-auto border-b pb-px">
        {TABS.map((tab) => {
          const active = tab.href === "/members/trial" ? pathname === tab.href : pathname.startsWith(tab.href)
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "-mb-px inline-flex h-9 shrink-0 items-center gap-1.5 border-b-2 px-3 text-sm font-medium whitespace-nowrap transition-colors",
                active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <tab.icon className="size-4" />
              {tab.label}
            </Link>
          )
        })}
      </nav>
    </>
  )
}

// ─── URL filters ─────────────────────────────────────────────────────────────

/**
 * Filters that live in the query string (so they survive a reload and can be linked, e.g. the
 * Dashboard's `?historyAction=...` cards). Values equal to their default are dropped from the URL.
 */
export function useUrlFilters<T extends Record<string, string>>(defaults: T) {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const values = useMemo(() => {
    const out: Record<string, string> = {}
    for (const key of Object.keys(defaults)) out[key] = params.get(key) ?? defaults[key]
    return out as T
  }, [params, defaults])

  const setValues = (patch: Partial<T>) => {
    const next = new URLSearchParams(params.toString())
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined || value === defaults[key]) next.delete(key)
      else next.set(key, value)
    }
    const query = next.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  return { values, setValues }
}

// ─── Pins (prototype: localStorage) ──────────────────────────────────────────

const PIN_KEY = "sentra-proto:trial-pinned"
const pinListeners = new Set<() => void>()

function subscribePins(listener: () => void) {
  pinListeners.add(listener)
  return () => {
    pinListeners.delete(listener)
  }
}

/**
 * Pinned members float to the top of the Monitoring list. Prototype behaviour: kept in
 * `localStorage` only, as a personal working note (no backend).
 */
export function usePinnedTrial() {
  const raw = useSyncExternalStore(
    subscribePins,
    () => window.localStorage.getItem(PIN_KEY) ?? "[]",
    () => "[]",
  )
  const pinned = useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : []
    } catch {
      return []
    }
  }, [raw])

  const toggle = (id: string) => {
    const next = pinned.includes(id) ? pinned.filter((p) => p !== id) : [...pinned, id]
    window.localStorage.setItem(PIN_KEY, JSON.stringify(next))
    pinListeners.forEach((l) => l())
  }
  return { pinned, toggle }
}

export function PinButton({ pinned, name, onToggle }: { pinned: boolean; name: string; onToggle: () => void }) {
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-pressed={pinned}
      aria-label={pinned ? `Lepas pin ${name}` : `Pin ${name}`}
      onClick={onToggle}
    >
      {pinned ? <RiStarFill className="text-highlight" /> : <RiStarLine className="text-muted-foreground" />}
    </Button>
  )
}

// ─── Cells ───────────────────────────────────────────────────────────────────

const STATUS_TONE: Record<TrialStatus, StatusTone> = { active: "success", inactive: "warning", expired: "danger" }

export function TrialStatusBadge({ status }: { status: TrialStatus }) {
  return <StatusBadge tone={STATUS_TONE[status]}>{TRIAL_STATUS_LABEL[status]}</StatusBadge>
}

const REASON_LABEL = new Map<ReasonKey, string>([...BASE_REASONS, NO_ANSWER_REASON].map((r) => [r.key, r.label]))

/** Reasons as outline badges; all five base reasons collapse into "Semua". */
export function ReasonBadges({ reasons }: { reasons: ReasonKey[] }) {
  if (reasons.length === 0) return <span className="text-muted-foreground">-</span>
  const all = BASE_REASONS.every((r) => reasons.includes(r.key))
  const labels = all ? ["Semua"] : reasons.map((r) => REASON_LABEL.get(r) ?? r)
  return (
    <div className="flex flex-wrap gap-1">
      {labels.map((label) => (
        <Badge key={label} variant="outline">
          {label}
        </Badge>
      ))}
    </div>
  )
}

const actionOptions = HISTORY_ACTIONS.map((a) => ({ value: a.key, label: a.label }))

export function HistoryActionSelect({
  value,
  label,
  onChange,
}: {
  value: HistoryActionKey | null
  label: string
  onChange: (value: HistoryActionKey | null) => void
}) {
  return (
    <OptionSelect
      size="sm"
      ariaLabel={label}
      value={value ?? ""}
      placeholder="Pilih"
      options={actionOptions}
      onChange={(v) => onChange((v || null) as HistoryActionKey | null)}
      className="w-44"
    />
  )
}

export function MemberNotes({ id, name, value, onSave }: { id: string; name: string; value: string; onSave: (notes: string) => void }) {
  const [text, setText] = useState(value)
  return (
    <Textarea
      key={id}
      aria-label={`Catatan ${name}`}
      rows={1}
      value={text}
      placeholder="Tulis catatan..."
      onChange={(e) => setText(e.target.value)}
      onBlur={() => text !== value && onSave(text)}
      className="min-h-8 w-52 resize-none bg-card py-1.5 text-sm"
    />
  )
}
