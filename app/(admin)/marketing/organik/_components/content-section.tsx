"use client"

import { useMemo, useState } from "react"
import { RiAddLine, RiCalendarLine, RiDeleteBinLine, RiEditLine, RiExternalLinkLine, RiListUnordered, RiSearchLine } from "@remixicon/react"

import { CalendarChip, CALENDAR_TODAY, MonthCalendar, type CalendarView } from "@/components/calendar/month-calendar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate, formatDateTime } from "@/lib/format"
import { CONTENT_STATUSES, type ContentItem, type ContentStatus, type SocialAccount } from "@/lib/mock/marketing"
import { cn } from "@/lib/utils"
import { ConfirmDialog } from "../../_components/kit/confirm-dialog"
import { OptionSelect } from "../../_components/kit/option-select"
import { PageSizeSelect, Pager } from "../../_components/kit/pager"
import { useProtoToast } from "../../_components/kit/proto-toast"
import { RowMenu } from "../../_components/kit/row-menu"
import { TabFilter } from "../../_components/kit/tab-filter"
import { ContentDialog, ContentMultiDialog } from "./content-forms"
import {
  ContentStatusBadge,
  PlatformTag,
  formatLabel,
  picName,
  picOptions,
  platformLabel,
  platformOf,
  platformShort,
  scheduledDay,
  statusOptions,
} from "./organik-parts"

/** The content calendar opens in the week row, like the source. */
const ORGANIK_INITIAL_VIEW: CalendarView = "week"

type View = "list" | "calendar"
type DialogState = { item?: ContentItem; defaultSchedule?: string } | null

/**
 * Content ideas and schedule. With `accountId` it is the section of one platform tab (list or
 * calendar); with `accountId = null` it is the "Semua" tab: the calendar of every platform.
 */
export function ContentSection({
  accountId,
  accounts,
  contents,
  setContents,
}: {
  accountId: string | null
  accounts: SocialAccount[]
  contents: ContentItem[]
  setContents: React.Dispatch<React.SetStateAction<ContentItem[]>>
}) {
  const toast = useProtoToast()
  const all = accountId === null
  const [view, setView] = useState<View>(all ? "calendar" : "list")
  const [dialog, setDialog] = useState<DialogState>(null)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<ContentItem | null>(null)

  const scoped = useMemo(() => contents.filter((c) => all || c.accountId === accountId), [contents, all, accountId])
  const detail = contents.find((c) => c.id === detailId) ?? null

  const setStatus = (id: string, status: ContentStatus) => {
    setContents((current) => current.map((c) => (c.id === id ? { ...c, status } : c)))
    toast("Status konten diubah (data contoh).")
  }

  return (
    <Card>
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <CardTitle>{all ? "Kalender Konten Semua Platform" : "Ide & Jadwal Konten"}</CardTitle>
          <p className="text-xs text-muted-foreground">
            {all
              ? "Klik hari untuk melihat jadwalnya; brief lengkap dibuka dari judul di panel hari. Konten tanpa jadwal ada di daftar tab platformnya."
              : "Klik konten untuk melihat brief lengkap (di kalender: lewat judul di panel hari). Konten tanpa jadwal hanya tampil di daftar."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!all && (
            <div role="group" aria-label="Tampilan" className="inline-flex rounded-lg border bg-card p-0.5">
              {(
                [
                  ["list", "Daftar", RiListUnordered],
                  ["calendar", "Kalender", RiCalendarLine],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={view === key}
                  onClick={() => setView(key)}
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium transition-colors",
                    view === key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                </button>
              ))}
            </div>
          )}
          <Button size="sm" onClick={() => setDialog({})}>
            <RiAddLine />
            Tambah konten
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {view === "list" && !all ? (
          <ContentList items={scoped} onOpen={(c) => setDetailId(c.id)} onEdit={(c) => setDialog({ item: c })} onDelete={setToDelete} onStatus={setStatus} />
        ) : (
          <ContentCalendar
            items={scoped}
            accounts={accounts}
            showPlatform={all}
            onOpen={(c) => setDetailId(c.id)}
            onCreate={(day) => setDialog({ defaultSchedule: `${day}T09:00` })}
            onMove={(id, day) => {
              setContents((current) => current.map((c) => (c.id === id && c.scheduledAt ? { ...c, scheduledAt: `${day}${c.scheduledAt.slice(10)}` } : c)))
              toast(`Jadwal dipindah ke ${formatDate(day)} (data contoh).`)
            }}
          />
        )}
      </CardContent>

      <DetailSheet item={detail} accounts={accounts} onClose={() => setDetailId(null)} onEdit={(c) => setDialog({ item: c })} onDelete={setToDelete} onStatus={setStatus} />
      {dialog &&
        (all && !dialog.item ? (
          <ContentMultiDialog
            accounts={accounts}
            defaultSchedule={dialog.defaultSchedule}
            onClose={() => setDialog(null)}
            onSave={(items) => {
              setContents((current) => [...items, ...current])
              setDialog(null)
              toast(`${items.length} konten ditambahkan (data contoh).`)
            }}
          />
        ) : (
          <ContentDialog
            accountId={dialog.item?.accountId ?? accountId!}
            item={dialog.item}
            defaultSchedule={dialog.defaultSchedule}
            onClose={() => setDialog(null)}
            onSave={(item) => {
              setContents((current) => (current.some((c) => c.id === item.id) ? current.map((c) => (c.id === item.id ? item : c)) : [item, ...current]))
              setDialog(null)
              toast(dialog.item ? "Konten diperbarui (data contoh)." : "Konten ditambahkan (data contoh).")
            }}
          />
        ))}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Hapus konten?"
        description={toDelete ? `"${toDelete.title}" dihapus dari daftar dan kalender. (Prototipe: data tidak disimpan.)` : ""}
        confirmLabel="Hapus"
        destructive
        onConfirm={() => {
          if (!toDelete) return
          setContents((current) => current.filter((c) => c.id !== toDelete.id))
          setDetailId((cur) => (cur === toDelete.id ? null : cur))
          toast("Konten dihapus (data contoh).")
        }}
      />
    </Card>
  )
}

function ContentList({
  items,
  onOpen,
  onEdit,
  onDelete,
  onStatus,
}: {
  items: ContentItem[]
  onOpen: (c: ContentItem) => void
  onEdit: (c: ContentItem) => void
  onDelete: (c: ContentItem) => void
  onStatus: (id: string, status: ContentStatus) => void
}) {
  const [status, setStatus] = useState("all")
  const [search, setSearch] = useState("")
  const [pic, setPic] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const query = search.trim().toLowerCase()
  const searched = items.filter((c) => {
    if (query && !c.title.toLowerCase().includes(query)) return false
    if (pic && c.picEmail !== pic) return false
    const day = scheduledDay(c)
    if (from && (!day || day < from)) return false
    if (to && (!day || day > to)) return false
    return true
  })
  const counts = (key: string) => (key === "all" ? searched.length : searched.filter((c) => c.status === key).length)
  const filtered = searched.filter((c) => status === "all" || c.status === status).sort((a, b) => (b.scheduledAt ?? "").localeCompare(a.scheduledAt ?? ""))
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const reset = () => setPage(1)

  return (
    <div className="flex flex-col gap-3">
      <TabFilter
        label="Status konten"
        value={status}
        onChange={(v) => {
          setStatus(v)
          reset()
        }}
        options={[{ key: "all", label: "Semua", count: counts("all") }, ...CONTENT_STATUSES.map((s) => ({ key: s.value, label: s.label, count: counts(s.value) }))]}
      />
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1 lg:max-w-64">
          <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Cari judul"
            placeholder="Cari judul"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              reset()
            }}
            className="bg-card pl-8"
          />
        </div>
        <OptionSelect
          ariaLabel="Filter PIC"
          value={pic}
          onChange={(v) => {
            setPic(v)
            reset()
          }}
          options={[{ value: "", label: "Semua PIC" }, ...picOptions]}
          placeholder="PIC"
          className="w-full lg:w-44"
        />
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="shrink-0 text-sm text-muted-foreground">Jadwal</span>
          <Input
            type="date"
            aria-label="Jadwal dari"
            value={from}
            max={to || undefined}
            onChange={(e) => {
              setFrom(e.target.value)
              reset()
            }}
            className="min-w-0 flex-1 bg-card lg:w-40 lg:flex-none"
          />
          <span className="text-muted-foreground">–</span>
          <Input
            type="date"
            aria-label="Jadwal sampai"
            value={to}
            min={from || undefined}
            onChange={(e) => {
              setTo(e.target.value)
              reset()
            }}
            className="min-w-0 flex-1 bg-card lg:w-40 lg:flex-none"
          />
        </div>
        <PageSizeSelect
          value={pageSize}
          onChange={(n) => {
            setPageSize(n)
            reset()
          }}
          className="w-32 lg:ml-auto"
        />
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Judul &amp; brief</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Jadwal tayang</TableHead>
              <TableHead>PIC</TableHead>
              <TableHead>Link</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  Belum ada konten yang cocok.
                </TableCell>
              </TableRow>
            )}
            {rows.map((c) => (
              <TableRow key={c.id} className="cursor-pointer" onClick={() => onOpen(c)}>
                <TableCell className="max-w-md min-w-64 align-top whitespace-normal">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium">{c.title}</span>
                    <span className="text-xs text-muted-foreground">{formatLabel(c.format)}</span>
                    {c.brief && <span className="line-clamp-2 text-xs text-foreground/80">{c.brief}</span>}
                  </div>
                </TableCell>
                <TableCell className="align-top" onClick={(e) => e.stopPropagation()}>
                  <OptionSelect size="sm" ariaLabel={`Status ${c.title}`} value={c.status} options={statusOptions} onChange={(v) => onStatus(c.id, v as ContentStatus)} className="w-36" />
                </TableCell>
                <TableCell className="align-top whitespace-nowrap">
                  {c.scheduledAt ? formatDateTime(c.scheduledAt) : <span className="text-muted-foreground">Belum dijadwalkan</span>}
                </TableCell>
                <TableCell className="align-top whitespace-nowrap">{picName(c.picEmail) ?? "-"}</TableCell>
                <TableCell className="align-top" onClick={(e) => e.stopPropagation()}>
                  {c.publishedUrl ? (
                    <a href={c.publishedUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline">
                      Buka
                      <RiExternalLinkLine className="size-3.5" />
                    </a>
                  ) : (
                    "-"
                  )}
                </TableCell>
                <TableCell className="text-right align-top" onClick={(e) => e.stopPropagation()}>
                  <RowMenu
                    label={`Aksi ${c.title}`}
                    items={[
                      { label: "Edit", icon: <RiEditLine />, onSelect: () => onEdit(c) },
                      { label: "Hapus", icon: <RiDeleteBinLine />, destructive: true, onSelect: () => onDelete(c) },
                    ]}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pager page={page} pageSize={pageSize} total={filtered.length} onPage={setPage} />
    </div>
  )
}

function ContentCalendar({
  items,
  accounts,
  showPlatform,
  onOpen,
  onCreate,
  onMove,
}: {
  items: ContentItem[]
  accounts: SocialAccount[]
  showPlatform: boolean
  onOpen: (c: ContentItem) => void
  onCreate: (day: string) => void
  onMove: (id: string, day: string) => void
}) {
  const [selectedDay, setSelectedDay] = useState<string | null>(CALENDAR_TODAY)
  // The week row needs the full card width for readable titles, so the day panel moves under it.
  const [calendarView, setCalendarView] = useState<CalendarView>(ORGANIK_INITIAL_VIEW)
  const week = calendarView === "week"

  const byDay = useMemo(() => {
    const map = new Map<string, ContentItem[]>()
    for (const c of items) {
      const day = scheduledDay(c)
      if (day && c.status !== "cancelled") map.set(day, [...(map.get(day) ?? []), c])
    }
    return map
  }, [items])
  const unscheduled = items.filter((c) => !c.scheduledAt).length
  const selected = selectedDay ? (byDay.get(selectedDay) ?? []) : []

  return (
    <div className={cn("flex flex-col items-start gap-6", !week && "lg:flex-row")}>
      <div className="w-full min-w-0 flex-1">
        <MonthCalendar
          viewSwitch
          initialView={ORGANIK_INITIAL_VIEW}
          onViewChange={setCalendarView}
          // Navigating drops the selection unless the new anchor is the selected day (a view switch recentres on it).
          onDateChange={(next) => setSelectedDay((current) => (current === next ? current : null))}
          eventsByDay={byDay}
          selectedDay={selectedDay}
          onDayClick={setSelectedDay}
          countLabel={(n) => `${n} konten`}
          dayCount="always"
          eventTitle={(c) => c.title}
          renderEvent={(c, { view }) => {
            const tone = c.status === "published" ? "border-l-primary" : c.status === "idea" || c.status === "draft" ? "border-dashed" : undefined
            const platform = platformOf(c, accounts)
            // The month grid has room for one line: short platform code and title. The week row shows
            // the platform's name, the format and the full title.
            if (view === "month") return <CalendarChip className={tone}>{showPlatform ? `${platformShort(platform)} · ${c.title}` : c.title}</CalendarChip>
            return (
              <CalendarChip wrap className={cn("flex flex-col gap-0.5 py-1", tone)}>
                <span className="text-[10px] text-muted-foreground">
                  {showPlatform && <span className="font-medium text-foreground">{platformLabel(platform)} · </span>}
                  {formatLabel(c.format)}
                  {c.scheduledAt && ` · ${formatDateTime(c.scheduledAt).split(", ").pop()}`}
                </span>
                <span className="font-medium">{c.title}</span>
              </CalendarChip>
            )
          }}
          onMoveEvent={onMove}
        />
        {unscheduled > 0 && <p className="mt-2 text-xs text-muted-foreground">{unscheduled} konten belum dijadwalkan, lihat di daftar.</p>}
      </div>
      <div className={cn("w-full shrink-0 rounded-lg border bg-card p-3", !week && "lg:w-80")}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">{selectedDay ? formatDate(selectedDay) : "Pilih hari"}</h3>
            <p className="text-xs text-muted-foreground">{selectedDay ? `${selected.length} konten` : "Klik hari untuk melihat jadwalnya"}</p>
          </div>
          {selectedDay && (
            <Button variant="outline" size="xs" onClick={() => onCreate(selectedDay)}>
              <RiAddLine />
              Tambah
            </Button>
          )}
        </div>
        <ul className="mt-2 flex flex-col divide-y">
          {selected.map((c) => (
            <li key={c.id} className="flex flex-col gap-1 py-2.5">
              <button type="button" onClick={() => onOpen(c)} className="text-left text-sm font-medium underline-offset-4 hover:underline">
                {c.title}
              </button>
              <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <PlatformTag platform={platformOf(c, accounts)} />
                {formatLabel(c.format)} · {c.scheduledAt ? formatDateTime(c.scheduledAt).split(", ").pop() : ""}
                <ContentStatusBadge status={c.status} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="text-sm break-words">{children}</div>
    </div>
  )
}

function DetailSheet({
  item,
  accounts,
  onClose,
  onEdit,
  onDelete,
  onStatus,
}: {
  item: ContentItem | null
  accounts: SocialAccount[]
  onClose: () => void
  onEdit: (c: ContentItem) => void
  onDelete: (c: ContentItem) => void
  onStatus: (id: string, status: ContentStatus) => void
}) {
  return (
    <Sheet open={!!item} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 sm:max-w-lg">
        <SheetHeader className="border-b pr-12">
          <SheetTitle className="text-lg leading-snug">{item?.title ?? "Konten"}</SheetTitle>
          <SheetDescription>{item ? `${platformLabel(platformOf(item, accounts))} · ${formatLabel(item.format)}` : "Detail konten"}</SheetDescription>
        </SheetHeader>
        {item && (
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Row label="Status">
                <OptionSelect size="sm" ariaLabel="Status konten" value={item.status} options={statusOptions} onChange={(v) => onStatus(item.id, v as ContentStatus)} className="w-40" />
              </Row>
              <Row label="Jadwal tayang">{item.scheduledAt ? formatDateTime(item.scheduledAt) : "Belum dijadwalkan"}</Row>
              <Row label="PIC">{picName(item.picEmail) ?? "-"}</Row>
              <Row label="Link tayang">
                {item.publishedUrl ? (
                  <a href={item.publishedUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                    <span className="truncate">{item.publishedUrl}</span>
                    <RiExternalLinkLine className="size-3.5 shrink-0" />
                  </a>
                ) : (
                  "-"
                )}
              </Row>
            </div>
            <Row label="Ide / brief">{item.brief ? <p className="whitespace-pre-line">{item.brief}</p> : "-"}</Row>
            {item.notes && (
              <Row label="Catatan">
                <p className="whitespace-pre-line">{item.notes}</p>
              </Row>
            )}
            <Row label={`Tautan media (${item.mediaUrls.length})`}>
              {item.mediaUrls.length === 0 ? (
                "-"
              ) : (
                <ul className="flex flex-col gap-1">
                  {item.mediaUrls.map((m) => (
                    <li key={m}>
                      <a href={m} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                        <span className="truncate">{m}</span>
                        <RiExternalLinkLine className="size-3.5 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </Row>
          </div>
        )}
        {item && (
          <div className="flex gap-2 border-t p-4">
            <Button variant="outline" className="flex-1" onClick={() => onEdit(item)}>
              <RiEditLine />
              Edit
            </Button>
            <Button variant="destructive" className="flex-1" onClick={() => onDelete(item)}>
              <RiDeleteBinLine />
              Hapus
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
