"use client"

import { useState } from "react"
import { RiAddLine, RiCloseLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  type ContentFormat,
  type ContentItem,
  type ContentStatus,
  type SocialAccount,
  type SocialPlatform,
} from "@/lib/mock/marketing"
import { Field } from "../../_components/kit/field"
import { OptionSelect } from "../../_components/kit/option-select"
import { formatOptions, picOptions, platformLabel, statusOptions, toLocalInput, toScheduledAt } from "./organik-parts"

const MAX_MEDIA = 10
let created = 0
const nextId = () => `ct-new-${++created}`

/** Create / edit one content item. `defaultSchedule` pre-fills the day clicked on the calendar. */
export function ContentDialog({
  accountId,
  item,
  defaultSchedule,
  onClose,
  onSave,
}: {
  accountId: string
  item?: ContentItem
  defaultSchedule?: string
  onClose: () => void
  onSave: (item: ContentItem) => void
}) {
  const [title, setTitle] = useState(item?.title ?? "")
  const [brief, setBrief] = useState(item?.brief ?? "")
  const [format, setFormat] = useState<ContentFormat>(item?.format ?? "reel")
  const [status, setStatus] = useState<ContentStatus>(item?.status ?? "idea")
  const [schedule, setSchedule] = useState(toLocalInput(item?.scheduledAt ?? null) || defaultSchedule || "")
  const [url, setUrl] = useState(item?.publishedUrl ?? "")
  const [pic, setPic] = useState(item?.picEmail ?? "")
  const [notes, setNotes] = useState(item?.notes ?? "")
  const [media, setMedia] = useState<string[]>(item?.mediaUrls ?? [])
  const [mediaDraft, setMediaDraft] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})

  const addMedia = () => {
    const value = mediaDraft.trim()
    if (!/^https?:\/\//.test(value)) {
      setErrors((e) => ({ ...e, media: "Tautan harus diawali http:// atau https://." }))
      return
    }
    if (media.length >= MAX_MEDIA) {
      setErrors((e) => ({ ...e, media: `Paling banyak ${MAX_MEDIA} tautan.` }))
      return
    }
    setMedia((m) => [...m, value])
    setMediaDraft("")
    setErrors((e) => ({ ...e, media: "" }))
  }

  const submit = () => {
    const next: Record<string, string> = {}
    if (!title.trim()) next.title = "Judul wajib diisi."
    if (url && !/^https?:\/\//.test(url)) next.url = "Link tayang harus diawali http:// atau https://."
    if (status === "scheduled" && !schedule) next.schedule = "Konten Terjadwal perlu tanggal dan jam tayang."
    setErrors(next)
    if (Object.keys(next).length) return
    onSave({
      id: item?.id ?? nextId(),
      accountId,
      title: title.trim(),
      brief: brief.trim() || null,
      format,
      status,
      scheduledAt: toScheduledAt(schedule),
      publishedUrl: url.trim() || null,
      picEmail: pic || null,
      notes: notes.trim() || null,
      mediaUrls: media,
    })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{item ? "Edit Konten" : "Tambah Konten"}</DialogTitle>
          <DialogDescription>Tulis ide atau jadwalkan konten. Tanpa jadwal, konten hanya tampil di daftar.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Judul" htmlFor="ct-title" required error={errors.title} className="sm:col-span-2">
            <Input id="ct-title" value={title} maxLength={200} placeholder="Contoh: Tips cegah resi dobel saat packing" onChange={(e) => setTitle(e.target.value)} className="bg-card" />
          </Field>
          <Field label="Ide / brief" htmlFor="ct-brief" className="sm:col-span-2">
            <Textarea id="ct-brief" rows={4} value={brief} placeholder="Hook, poin utama, CTA, referensi..." onChange={(e) => setBrief(e.target.value)} className="bg-card" />
          </Field>
          <Field label="Format" htmlFor="ct-format" required>
            <OptionSelect id="ct-format" ariaLabel="Format" value={format} onChange={(v) => setFormat(v as ContentFormat)} options={formatOptions} className="w-full" />
          </Field>
          <Field label="Status" htmlFor="ct-status">
            <OptionSelect id="ct-status" ariaLabel="Status" value={status} onChange={(v) => setStatus(v as ContentStatus)} options={statusOptions} className="w-full" />
          </Field>
          <Field label="Jadwal tayang" htmlFor="ct-schedule" error={errors.schedule}>
            <Input id="ct-schedule" type="datetime-local" value={schedule} onChange={(e) => setSchedule(e.target.value)} className="bg-card" />
          </Field>
          <Field label="PIC" htmlFor="ct-pic">
            <OptionSelect id="ct-pic" ariaLabel="PIC" value={pic} onChange={setPic} options={[{ value: "", label: "Tanpa PIC" }, ...picOptions]} placeholder="Pilih PIC" className="w-full" />
          </Field>
          <Field label="Link tayang" htmlFor="ct-url" error={errors.url} hint="Isi setelah konten dipublikasikan." className="sm:col-span-2">
            <Input id="ct-url" type="url" value={url} placeholder="https://..." onChange={(e) => setUrl(e.target.value)} className="bg-card" />
          </Field>
          <Field label={`Tautan media (${media.length}/${MAX_MEDIA})`} htmlFor="ct-media" error={errors.media} hint="Prototipe: unggah file tidak tersedia, cukup tempel tautannya." className="sm:col-span-2">
            <div className="flex gap-2">
              <Input id="ct-media" value={mediaDraft} placeholder="https://drive.example/..." onChange={(e) => setMediaDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addMedia() } }} className="bg-card" />
              <Button type="button" variant="outline" onClick={addMedia}>
                <RiAddLine />
                Tambah
              </Button>
            </div>
            {media.length > 0 && (
              <ul className="flex flex-col gap-1">
                {media.map((m) => (
                  <li key={m} className="flex items-center gap-2 rounded-md border bg-card px-2 py-1 text-xs">
                    <span className="min-w-0 flex-1 truncate">{m}</span>
                    <Button type="button" variant="ghost" size="icon-xs" aria-label={`Hapus tautan ${m}`} onClick={() => setMedia((cur) => cur.filter((x) => x !== m))}>
                      <RiCloseLine />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Field>
          <Field label="Catatan" htmlFor="ct-notes" className="sm:col-span-2">
            <Textarea id="ct-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="bg-card" />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={submit}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

type PlatformRow = { checked: boolean; format: ContentFormat; schedule: string }

/** "Tambah konten" on the Semua tab: one idea, posted to several platforms at once. */
export function ContentMultiDialog({
  accounts,
  defaultSchedule,
  onClose,
  onSave,
}: {
  accounts: SocialAccount[]
  defaultSchedule?: string
  onClose: () => void
  onSave: (items: ContentItem[]) => void
}) {
  const [title, setTitle] = useState("")
  const [brief, setBrief] = useState("")
  const [rows, setRows] = useState<Record<SocialPlatform, PlatformRow>>(() => {
    const out = {} as Record<SocialPlatform, PlatformRow>
    for (const a of accounts) out[a.platform] = { checked: false, format: "reel", schedule: defaultSchedule ?? "" }
    return out
  })
  const [error, setError] = useState<string | null>(null)

  const patch = (platform: SocialPlatform, next: Partial<PlatformRow>) => setRows((r) => ({ ...r, [platform]: { ...r[platform], ...next } }))

  const submit = () => {
    const chosen = accounts.filter((a) => rows[a.platform]?.checked)
    if (!title.trim()) return setError("Judul wajib diisi.")
    if (chosen.length === 0) return setError("Pilih minimal satu platform.")
    setError(null)
    onSave(
      chosen.map((a) => {
        const row = rows[a.platform]
        return {
          id: nextId(),
          accountId: a.id,
          title: title.trim(),
          brief: brief.trim() || null,
          format: row.format,
          status: row.schedule ? "scheduled" : "idea",
          scheduledAt: toScheduledAt(row.schedule),
          publishedUrl: null,
          picEmail: null,
          notes: null,
          mediaUrls: [],
        } satisfies ContentItem
      }),
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Tambah Konten ke Banyak Platform</DialogTitle>
          <DialogDescription>Satu judul, jadwal berbeda per platform. Tanpa jadwal, konten masuk sebagai Ide.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Field label="Judul" htmlFor="mc-title" required>
            <Input id="mc-title" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} className="bg-card" />
          </Field>
          <Field label="Ide / brief" htmlFor="mc-brief">
            <Textarea id="mc-brief" rows={3} value={brief} onChange={(e) => setBrief(e.target.value)} className="bg-card" />
          </Field>
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Platform</span>
            {accounts.map((a) => {
              const row = rows[a.platform]
              return (
                <div key={a.id} className="grid grid-cols-1 items-center gap-2 rounded-lg border p-2.5 sm:grid-cols-[9rem_1fr_1fr]">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <Checkbox checked={row.checked} onCheckedChange={(v) => patch(a.platform, { checked: !!v })} aria-label={`Tayangkan di ${platformLabel(a.platform)}`} />
                    {platformLabel(a.platform)}
                    {!a.isActive && <span className="text-xs font-normal text-muted-foreground">(nonaktif)</span>}
                  </label>
                  <OptionSelect size="sm" ariaLabel={`Format ${platformLabel(a.platform)}`} value={row.format} onChange={(v) => patch(a.platform, { format: v as ContentFormat })} options={formatOptions} className="w-full" disabled={!row.checked} />
                  <Input type="datetime-local" aria-label={`Jadwal ${platformLabel(a.platform)}`} value={row.schedule} onChange={(e) => patch(a.platform, { schedule: e.target.value })} disabled={!row.checked} className="h-7 bg-card" />
                </div>
              )
            })}
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={submit}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
