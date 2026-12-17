"use client"

import { useState } from "react"
import { RiFileCopyLine } from "@remixicon/react"

import { protoToast } from "@/app/(admin)/_p4/proto-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { API_SCOPES, DEMO_TOKEN, type ApiToken } from "@/lib/mock/akses-api"
import { ScopeChecklist } from "./scope-checklist"

const hasAnyScope = (scopes: string[]) => scopes.some((s) => API_SCOPES.some((a) => a.key === s))

/**
 * Two steps: name and scopes, then the new token is shown once. Prototype behaviour: the token is
 * always the same fake value and nothing is stored.
 */
export function CreateTokenDialog({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (name: string, scopes: string[]) => void
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <CreateForm onClose={onClose} onCreate={onCreate} />
      </DialogContent>
    </Dialog>
  )
}

function CreateForm({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, scopes: string[]) => void }) {
  const [name, setName] = useState("")
  const [scopes, setScopes] = useState<string[]>(["laporan.baca"])
  const [created, setCreated] = useState(false)

  if (created) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Token Dibuat</DialogTitle>
          <DialogDescription>Salin token ini sekarang. Token tidak akan ditampilkan lagi setelah dialog ditutup.</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <Input readOnly value={DEMO_TOKEN} className="font-mono text-xs" onFocus={(e) => e.target.select()} />
          <Button variant="outline" size="icon" aria-label="Salin token" onClick={() => protoToast("Token contoh disalin")}>
            <RiFileCopyLine />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">Prototipe: token hanya contoh.</p>
        <DialogFooter>
          <Button onClick={onClose}>Selesai</Button>
        </DialogFooter>
      </>
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Buat Token API</DialogTitle>
        <DialogDescription>Semua cakupan bersifat baca saja, kecuali komentar tiket, buat tiket dan kirim laporan masalah. Beri hanya akses yang dipakai klien.</DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="token-name">Nama klien</Label>
          <Input id="token-name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Skrip laporan tim admin" />
        </div>
        <ScopeChecklist selected={scopes} onChange={setScopes} idPrefix="create-scope" />
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button
          disabled={!name.trim() || !hasAnyScope(scopes)}
          onClick={() => {
            onCreate(name.trim(), scopes)
            setCreated(true)
          }}
        >
          Buat Token
        </Button>
      </DialogFooter>
    </>
  )
}

export function EditScopesDialog({
  token,
  onClose,
  onSave,
}: {
  token: ApiToken | null
  onClose: () => void
  onSave: (scopes: string[]) => void
}) {
  return (
    <Dialog open={token !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        {token && <EditForm key={token.id} token={token} onClose={onClose} onSave={onSave} />}
      </DialogContent>
    </Dialog>
  )
}

function EditForm({ token, onClose, onSave }: { token: ApiToken; onClose: () => void; onSave: (s: string[]) => void }) {
  const [scopes, setScopes] = useState(token.scopes)
  return (
    <>
      <DialogHeader>
        <DialogTitle>Ubah Cakupan Akses</DialogTitle>
        <DialogDescription>
          Token <span className="font-medium text-foreground">{token.name}</span> tetap sama; hanya cakupan akses yang berubah.
        </DialogDescription>
      </DialogHeader>
      <ScopeChecklist selected={scopes} onChange={setScopes} idPrefix="edit-scope" />
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button disabled={!hasAnyScope(scopes)} onClick={() => onSave(scopes)}>
          Simpan
        </Button>
      </DialogFooter>
    </>
  )
}

export function RevokeTokenDialog({ token, onClose, onConfirm }: { token: ApiToken | null; onClose: () => void; onConfirm: () => void }) {
  const [last, setLast] = useState(token)
  if (token && token !== last) setLast(token)
  const t = token ?? last

  return (
    <AlertDialog open={token !== null} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>Cabut Token</AlertDialogTitle>
          <AlertDialogDescription>
            Token <span className="font-medium text-foreground">{t?.name}</span> langsung berhenti bekerja dan tidak bisa diaktifkan lagi. Buat token baru jika klien masih membutuhkan akses.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            Cabut Token
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
