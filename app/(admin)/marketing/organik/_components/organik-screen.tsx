"use client"

import { useState } from "react"
import { RiEditLine, RiExternalLinkLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { StatusBadge } from "@/components/layout/status-badge"
import {
  contentItems,
  SOCIAL_PLATFORMS,
  socialAccounts,
  socialMetrics,
  type ContentItem,
  type SocialAccount,
  type SocialMetric,
  type SocialPlatform,
} from "@/lib/mock/marketing"
import { Field } from "../../_components/kit/field"
import { OptionSelect } from "../../_components/kit/option-select"
import { ProtoToastProvider, useProtoToast } from "../../_components/kit/proto-toast"
import { ContentSection } from "./content-section"
import { MetricsSection } from "./metrics-section"
import { platformLabel } from "./organik-parts"

const ALL_TAB = "all"

export function OrganikScreen() {
  return (
    <ProtoToastProvider>
      <OrganikContent />
    </ProtoToastProvider>
  )
}

function OrganikContent() {
  // Prototype: everything lives in state, so edits survive tab switches but not a reload.
  const [accounts, setAccounts] = useState<SocialAccount[]>(socialAccounts)
  const [metrics, setMetrics] = useState<SocialMetric[]>(socialMetrics)
  const [contents, setContents] = useState<ContentItem[]>(contentItems)

  return (
    <PageContainer>
      <PageHeader
        title="Organik"
        description="Media sosial milik sendiri: kalender konten semua platform, lalu satu tab per platform berisi akun, metrik yang dicatat manual, serta ide dan jadwal konten (data contoh)."
      />
      <Tabs defaultValue={ALL_TAB} className="min-w-0 gap-4">
        <div className="max-w-full overflow-x-auto">
          <TabsList className="w-max">
            <TabsTrigger value={ALL_TAB} className="px-3">
              Semua
            </TabsTrigger>
            {SOCIAL_PLATFORMS.map((p) => (
              <TabsTrigger key={p.value} value={p.value} className="px-3">
                {p.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value={ALL_TAB}>
          <ContentSection accountId={null} accounts={accounts} contents={contents} setContents={setContents} />
        </TabsContent>
        {SOCIAL_PLATFORMS.map((p) => {
          const account = accounts.find((a) => a.platform === p.value)
          return (
            <TabsContent key={p.value} value={p.value} className="flex flex-col gap-4">
              {account && (
                <>
                  <AccountCard account={account} onSave={(next) => setAccounts((cur) => cur.map((a) => (a.id === next.id ? next : a)))} />
                  <ContentSection accountId={account.id} accounts={accounts} contents={contents} setContents={setContents} />
                  <MetricsSection accountId={account.id} metrics={metrics} setMetrics={setMetrics} />
                </>
              )}
            </TabsContent>
          )
        })}
      </Tabs>
    </PageContainer>
  )
}

function AccountCard({ account, onSave }: { account: SocialAccount; onSave: (a: SocialAccount) => void }) {
  const toast = useProtoToast()
  const [open, setOpen] = useState(false)
  const label = platformLabel(account.platform as SocialPlatform)
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Akun {label}</span>
            <StatusBadge tone={account.isActive ? "success" : "neutral"}>{account.isActive ? "Aktif" : "Nonaktif"}</StatusBadge>
          </div>
          <span className="text-lg font-semibold break-all">{account.handle}</span>
          {account.url && (
            <a href={account.url} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-1 text-sm break-all underline-offset-4 hover:underline">
              {account.url}
              <RiExternalLinkLine className="size-3.5 shrink-0" />
            </a>
          )}
          {account.notes && <p className="text-sm whitespace-pre-line text-muted-foreground">{account.notes}</p>}
        </div>
        <Button variant="outline" size="sm" className="w-fit shrink-0" onClick={() => setOpen(true)}>
          <RiEditLine />
          Edit akun
        </Button>
      </CardContent>
      {open && (
        <AccountDialog
          account={account}
          onClose={() => setOpen(false)}
          onSave={(next) => {
            onSave(next)
            setOpen(false)
            toast("Akun diperbarui (data contoh).")
          }}
        />
      )}
    </Card>
  )
}

function AccountDialog({ account, onClose, onSave }: { account: SocialAccount; onClose: () => void; onSave: (a: SocialAccount) => void }) {
  const [handle, setHandle] = useState(account.handle)
  const [url, setUrl] = useState(account.url ?? "")
  const [active, setActive] = useState(account.isActive ? "yes" : "no")
  const [notes, setNotes] = useState(account.notes ?? "")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const label = platformLabel(account.platform as SocialPlatform)

  const submit = () => {
    const next: Record<string, string> = {}
    if (!handle.trim()) next.handle = "Handle wajib diisi."
    if (url && !/^https?:\/\//.test(url)) next.url = "Link profil harus diawali http:// atau https://."
    setErrors(next)
    if (Object.keys(next).length) return
    onSave({ ...account, handle: handle.trim(), url: url.trim() || null, isActive: active === "yes", notes: notes.trim() || null })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Akun {label}</DialogTitle>
          <DialogDescription>Handle dan link profil akun {label} perusahaan.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Field label="Handle" htmlFor="acc-handle" required error={errors.handle}>
            <Input id="acc-handle" value={handle} onChange={(e) => setHandle(e.target.value)} className="bg-card" />
          </Field>
          <Field label="Link profil" htmlFor="acc-url" error={errors.url}>
            <Input id="acc-url" type="url" value={url} placeholder="https://..." onChange={(e) => setUrl(e.target.value)} className="bg-card" />
          </Field>
          <Field label="Status akun" htmlFor="acc-active">
            <OptionSelect
              id="acc-active"
              ariaLabel="Status akun"
              value={active}
              onChange={setActive}
              options={[
                { value: "yes", label: "Aktif" },
                { value: "no", label: "Nonaktif" },
              ]}
              className="w-full"
            />
          </Field>
          <Field label="Catatan" htmlFor="acc-notes">
            <Textarea id="acc-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="bg-card" />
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
