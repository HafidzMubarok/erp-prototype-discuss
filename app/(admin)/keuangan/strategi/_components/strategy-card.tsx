"use client"

import { useMemo, useState } from "react"
import { RiAddLine, RiArrowDownSLine, RiDeleteBinLine, RiMore2Line, RiPencilLine, RiUserAddLine } from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { formatDateTime, formatRupiah, formatRupiahOrDash } from "@/lib/format"
import { getMemberPool } from "@/lib/mock/billing"
import { makeStrategyItem, type Strategy, type StrategyItem } from "@/lib/mock/finance-plan"
import { cn } from "@/lib/utils"
import { ConfirmDialog } from "../../_components/invoice-dialogs"
import { Hint, TableCard } from "../../_components/invoice-parts"
import { protoToast } from "../../_components/prototype"
import { StrategyNameDialog } from "./strategy-name-dialog"

type AmountField = "monthlyAmount" | "annualAmount" | "optimisticAmount"

const effectiveMonthly = (i: StrategyItem) => i.monthlyAmount ?? i.defaultMonthly
const effectiveAnnual = (i: StrategyItem) => i.annualAmount ?? i.defaultAnnual

function sum(values: (number | null)[]) {
  return values.reduce<{ total: number; missing: number }>((acc, v) => (v === null ? { ...acc, missing: acc.missing + 1 } : { ...acc, total: acc.total + v }), { total: 0, missing: 0 })
}

function caption(item: StrategyItem): string {
  if (item.basis === "invoice" && item.invoiceNumber) return `Default: invoice ${item.invoiceNumber}`
  if (item.basis === "planPrice") return "Default: harga paket"
  return `Tanpa default — ${item.noDefaultReason ?? "tanpa harga"}`
}

/** Amount that shows its default dimmed, highlights a manual value and opens an editor on click. */
function AmountCell({ value, fallback, title, onSave }: { value: number | null; fallback?: number | null; title: string; onSave: (v: number | null) => void }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState("")
  const manual = value !== null
  const shown = value ?? fallback ?? null
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(shown === null ? "" : String(shown))
        setOpen(next)
      }}
    >
      <PopoverTrigger
        aria-label={`Ubah ${title}`}
        className={cn(
          "cursor-pointer rounded px-1.5 py-0.5 text-right tabular-nums underline decoration-dashed decoration-muted-foreground underline-offset-4 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50",
          manual ? "bg-highlight/25 text-foreground no-underline" : "text-muted-foreground",
        )}
      >
        {formatRupiahOrDash(shown)}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <p className="text-sm font-medium">{title}</p>
        <Input type="number" inputMode="numeric" min={0} step={1000} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Nilai" placeholder="Kosongkan = hapus" />
        {fallback !== undefined && <Hint>Default: {formatRupiahOrDash(fallback)}</Hint>}
        <div className="flex justify-between gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!manual}
            onClick={() => {
              onSave(null)
              setOpen(false)
            }}
          >
            Reset
          </Button>
          <Button
            size="sm"
            onClick={() => {
              onSave(draft.trim() === "" ? null : Math.max(Number(draft) || 0, 0))
              setOpen(false)
            }}
          >
            Simpan
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function TotalBlock({ label, total, missing }: { label: string; total: number; missing: number }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-md border bg-muted/30 px-3 py-2">
      <span className="text-xs font-semibold text-muted-foreground">Total {label}</span>
      <span className="text-base font-bold tabular-nums">{formatRupiah(total)}</span>
      {missing > 0 && <span className="text-[11px] italic text-muted-foreground">{missing} baris tanpa nilai</span>}
    </div>
  )
}

/** One strategy: collapsible card with its member table, add-member search and totals. */
export function StrategyCard({ strategy, onChange }: { strategy: Strategy; onChange: (next: Strategy | null) => void }) {
  const [open, setOpen] = useState(true)
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const totals = useMemo(
    () => ({
      monthly: sum(strategy.items.map(effectiveMonthly)),
      annual: sum(strategy.items.map(effectiveAnnual)),
      optimistic: sum(strategy.items.map((i) => i.optimisticAmount)),
    }),
    [strategy.items],
  )

  const touch = (items: StrategyItem[]) => onChange({ ...strategy, items, updatedAt: "2026-12-17T10:00:00+07:00", updatedBy: "Rina Kartika" })
  const setAmount = (id: string, field: AmountField, v: number | null) => touch(strategy.items.map((i) => (i.id === id ? { ...i, [field]: v } : i)))

  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="flex items-center gap-2 border-b px-3 py-3 md:px-4">
          <CollapsibleTrigger className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left" aria-label={open ? "Tutup strategi" : "Buka strategi"}>
            <RiArrowDownSLine className={cn("size-4 shrink-0 transition-transform", !open && "-rotate-90")} />
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-semibold">{strategy.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {strategy.items.length} member · Bulanan {formatRupiah(totals.monthly.total)} · Optimis {formatRupiah(totals.optimistic.total)}
              </span>
            </div>
          </CollapsibleTrigger>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Aksi strategi" />}>
              <RiMore2Line />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setRenameOpen(true)}>
                <RiPencilLine /> Ganti nama
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
                <RiDeleteBinLine /> Hapus strategi
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <CollapsibleContent>
          <div className="flex flex-col gap-3 px-3 py-3 md:px-4">
            {strategy.items.length > 0 ? (
              <TableCard>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[34rem] text-sm">
                    <thead>
                      <tr className="border-b text-muted-foreground">
                        <th className="px-3 py-2 text-left font-medium">Member</th>
                        <th className="px-3 py-2 text-right font-medium">Bulanan</th>
                        <th className="px-3 py-2 text-right font-medium">Tahunan</th>
                        <th className="px-3 py-2 text-right font-medium">Optimis</th>
                        <th className="w-10 px-2 py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {strategy.items.map((item) => (
                        <tr key={item.id} className="border-b last:border-0">
                          <td className="min-w-48 px-3 py-2">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold">{item.member.name}</span>
                              <Badge variant="outline" className="px-1 py-0 text-[10px]">{item.member.planName}</Badge>
                            </div>
                            <span className="text-[11px] text-muted-foreground">{caption(item)}</span>
                          </td>
                          <td className="px-3 py-2 text-right">
                            <AmountCell value={item.monthlyAmount} fallback={item.defaultMonthly} title={`Bulanan — ${item.member.name}`} onSave={(v) => setAmount(item.id, "monthlyAmount", v)} />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <AmountCell value={item.annualAmount} fallback={item.defaultAnnual} title={`Tahunan — ${item.member.name}`} onSave={(v) => setAmount(item.id, "annualAmount", v)} />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <AmountCell value={item.optimisticAmount} title={`Optimis — ${item.member.name}`} onSave={(v) => setAmount(item.id, "optimisticAmount", v)} />
                          </td>
                          <td className="px-2 py-2">
                            <Button variant="ghost" size="icon-sm" className="text-destructive hover:bg-destructive/10" aria-label={`Hapus ${item.member.name}`} onClick={() => touch(strategy.items.filter((i) => i.id !== item.id))}>
                              <RiDeleteBinLine />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </TableCard>
            ) : (
              <p className="flex items-center gap-2 rounded-md border border-dashed px-3 py-6 text-sm text-muted-foreground">
                <RiUserAddLine className="size-4 shrink-0" />
                Belum ada member. Tambah member untuk mulai menghitung strategi ini.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <AddMember existing={new Set(strategy.items.map((i) => i.member.id))} onAdd={(item) => touch([...strategy.items, item])} />
              <span className="text-[11px] text-muted-foreground">
                Terakhir diubah: {strategy.updatedBy} · {formatDateTime(strategy.updatedAt)}
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              <TotalBlock label="Bulanan" {...totals.monthly} />
              <TotalBlock label="Tahunan" {...totals.annual} />
              <TotalBlock label="Optimis" {...totals.optimistic} />
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>

      <StrategyNameDialog
        key={`rename-${renameOpen}`}
        open={renameOpen}
        onOpenChange={setRenameOpen}
        title="Ganti nama strategi"
        submitLabel="Simpan"
        initialName={strategy.name}
        onSubmit={(name) => {
          onChange({ ...strategy, name })
          protoToast("Nama strategi diganti")
        }}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Hapus strategi "${strategy.name}"?`}
        description="Strategi dan semua barisnya dihapus untuk semua admin."
        confirmLabel="Hapus"
        destructive
        onConfirm={() => {
          onChange(null)
          protoToast("Strategi dihapus")
        }}
      />
    </div>
  )
}

function AddMember({ existing, onAdd }: { existing: Set<string>; onAdd: (item: StrategyItem) => void }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const q = query.trim().toLowerCase()
  const matches = q.length < 2 ? [] : getMemberPool().filter((m) => m.name.toLowerCase().includes(q) || m.email.includes(q)).slice(0, 6)
  return (
    <Popover open={open} onOpenChange={(next) => { setOpen(next); if (!next) setQuery("") }}>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <RiAddLine /> Tambah member
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama atau email member..." aria-label="Cari member" autoComplete="off" />
        {q.length >= 2 && matches.length === 0 && <Hint>Tidak ada member yang cocok.</Hint>}
        <ul className="grid gap-1">
          {matches.map((m) => {
            const added = existing.has(m.id)
            return (
              <li key={m.id}>
                <button
                  type="button"
                  disabled={added}
                  onClick={() => {
                    onAdd(makeStrategyItem(m, 2))
                    setOpen(false)
                  }}
                  className="flex w-full flex-col rounded-md border px-2.5 py-1.5 text-left transition-colors hover:bg-accent disabled:opacity-50"
                >
                  <span className="text-sm font-medium">{m.name}{added && " (sudah ada)"}</span>
                  <span className="text-xs text-muted-foreground">{m.email} · {m.planName}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
