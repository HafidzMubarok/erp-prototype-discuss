"use client"

import { useState } from "react"
import { RiAddLine, RiInformationLine } from "@remixicon/react"

import { ProtoToaster, protoToast } from "@/app/(admin)/_p4/proto-toast"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { StatusBadge, type StatusTone } from "@/components/layout/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate, formatNumber, formatRelativeTime } from "@/lib/format"
import { API_SCOPES, apiTokens, type ApiToken } from "@/lib/mock/akses-api"
import { MOCK_NOW } from "@/lib/mock/clock"
import { CreateTokenDialog, EditScopesDialog, RevokeTokenDialog } from "./token-dialogs"

const scopeLabel = (key: string) => API_SCOPES.find((s) => s.key === key)?.label ?? key

const statusMeta: Record<ApiToken["status"], { tone: StatusTone; label: string }> = {
  aktif: { tone: "success", label: "Aktif" },
  dicabut: { tone: "neutral", label: "Dicabut" },
  kedaluwarsa: { tone: "warning", label: "Kedaluwarsa" },
}

/** Akses API: tokens for scripts and assistants. Prototype behaviour: all changes are local state only. */
export function AksesApiContent() {
  const [tokens, setTokens] = useState<ApiToken[]>(apiTokens)
  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<ApiToken | null>(null)
  const [revokeTarget, setRevokeTarget] = useState<ApiToken | null>(null)

  return (
    <PageContainer>
      <PageHeader
        title="Akses API"
        description="Token untuk skrip dan asisten yang membaca data atau mengirim tindakan ke sistem."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <RiAddLine />
            Buat Token
          </Button>
        }
      />

      <div className="flex items-start gap-2 rounded-lg border bg-muted/50 p-3 text-sm text-muted-foreground">
        <RiInformationLine className="mt-0.5 size-4 shrink-0" />
        <div className="flex flex-col gap-1">
          <p>
            Token hanya ditampilkan sekali saat dibuat; simpan di pengaturan klien, jangan ditempel di chat. Cakupan akses token aktif bisa diubah lewat
            &quot;Ubah Akses&quot; tanpa mengganti token. Ada batas panggilan per jam untuk tiap token dan tiap cakupan.
          </p>
          <p className="font-medium text-foreground">Prototipe: token hanya contoh.</p>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Token</TableHead>
                <TableHead>Cakupan Akses</TableHead>
                <TableHead>Dibuat</TableHead>
                <TableHead>Terakhir Dipakai</TableHead>
                <TableHead className="text-right">Panggilan 1 Jam</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {tokens.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    Belum ada token
                  </TableCell>
                </TableRow>
              )}
              {tokens.map((t) => {
                const meta = statusMeta[t.status]
                return (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.name}</TableCell>
                    <TableCell>
                      <code className="text-xs">{t.prefix}…</code>
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      <div className="flex min-w-40 flex-wrap gap-1">
                        {t.scopes.map((s) => (
                          <Badge key={s} variant="outline" className="font-normal">
                            {scopeLabel(s)}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span>{formatDate(t.createdAt)}</span>
                        <span className="text-xs text-muted-foreground">{t.createdBy}</span>
                      </div>
                    </TableCell>
                    <TableCell>{t.lastUsedAt ? formatRelativeTime(t.lastUsedAt, MOCK_NOW) : "-"}</TableCell>
                    <TableCell className="text-right">{formatNumber(t.callsLastHour)}</TableCell>
                    <TableCell>
                      <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
                    </TableCell>
                    <TableCell>
                      {t.status !== "dicabut" && (
                        <div className="flex justify-end gap-1">
                          {t.status === "aktif" && (
                            <Button variant="ghost" size="sm" onClick={() => setEditTarget(t)}>
                              Ubah Akses
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setRevokeTarget(t)}>
                            Cabut
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

      <CreateTokenDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={(name, scopes) =>
          setTokens((l) => [
            {
              id: Math.max(0, ...l.map((x) => x.id)) + 1,
              name,
              prefix: "demo-0000",
              scopes,
              createdAt: MOCK_NOW.toISOString(),
              createdBy: "rina.kartika@sentra-admin.example",
              lastUsedAt: null,
              callsLastHour: 0,
              status: "aktif",
            },
            ...l,
          ])
        }
      />
      <EditScopesDialog
        token={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={(scopes) => {
          setTokens((l) => l.map((x) => (x.id === editTarget?.id ? { ...x, scopes } : x)))
          protoToast("Cakupan akses diperbarui (contoh)")
          setEditTarget(null)
        }}
      />
      <RevokeTokenDialog
        token={revokeTarget}
        onClose={() => setRevokeTarget(null)}
        onConfirm={() => {
          setTokens((l) => l.map((x) => (x.id === revokeTarget?.id ? { ...x, status: "dicabut" as const } : x)))
          protoToast("Token dicabut (contoh)")
          setRevokeTarget(null)
        }}
      />
      <ProtoToaster />
    </PageContainer>
  )
}
