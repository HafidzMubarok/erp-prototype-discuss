"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MOCK_MONTH, MOCK_YEAR } from "@/lib/mock/clock"
import { getReadyTrialMembers, type ReadyTrialMember } from "@/lib/mock/konversi-trial"
import { getKonversiInvoices } from "@/lib/mock/konversi-trial"
import { Hint, MemberCell, TableCard } from "../../_components/invoice-parts"
import { EmptyRows, RowsPerPageSelect, SearchInput, TablePagination, Toolbar, usePaging } from "../../_components/table-parts"
import { CreateKonversiDialog } from "./konversi-dialogs"
import { KonversiSummary } from "./konversi-summary"

/**
 * Siap Konversi: trial members flagged ready to convert that have no invoice yet. Members that
 * already have one are on the Tertunda tab, so the only action here is creating the invoice.
 */
export function EstimateView() {
  // Prototype behaviour: edits live in this component's state and are lost on reload.
  const [members, setMembers] = useState<ReadyTrialMember[]>(getReadyTrialMembers)
  const [invoices] = useState(getKonversiInvoices)
  const [search, setSearch] = useState("")
  const [creatingFor, setCreatingFor] = useState<ReadyTrialMember | null>(null)

  const q = search.trim().toLowerCase()
  const filtered = q ? members.filter((m) => m.name.toLowerCase().includes(q) || m.email.includes(q)) : members
  const paging = usePaging(filtered)

  return (
    <div className="flex flex-col gap-5">
      <KonversiSummary month={MOCK_MONTH} year={MOCK_YEAR} invoices={invoices} />
      <div className="flex flex-col gap-3">
        <Toolbar>
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v)
              paging.setPage(1)
            }}
            placeholder="Cari nama atau email..."
          />
          <div className="md:ml-auto">
            <RowsPerPageSelect value={paging.pageSize} onChange={paging.setPageSize} />
          </div>
        </Toolbar>
        <TableCard>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10 text-center">No</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Paket saat ini</TableHead>
                <TableHead className="min-w-52">Catatan</TableHead>
                <TableHead className="text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paging.pageRows.length === 0 && <EmptyRows colSpan={5}>Semua member siap konversi sudah punya invoice.</EmptyRows>}
              {paging.pageRows.map((m, i) => (
                <TableRow key={m.id}>
                  <TableCell className="text-center">{paging.offset + i + 1}</TableCell>
                  <TableCell>
                    <MemberCell name={m.name} email={m.email} />
                  </TableCell>
                  <TableCell>{m.referencePlan}</TableCell>
                  <TableCell>
                    <Input
                      value={m.notes}
                      aria-label={`Catatan ${m.name}`}
                      placeholder="Tambah catatan"
                      onChange={(e) => setMembers((list) => list.map((x) => (x.id === m.id ? { ...x, notes: e.target.value } : x)))}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="outline" size="sm" className="bg-card" onClick={() => setCreatingFor(m)}>
                      Buat Invoice
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination paging={paging} unit="member" />
        </TableCard>
        <Hint>Catatan hanya tersimpan di layar ini (prototipe). Setelah invoice dibuat, member pindah ke tab Tertunda.</Hint>
      </div>
      {creatingFor && (
        <CreateKonversiDialog
          mode="pending"
          month={MOCK_MONTH}
          year={MOCK_YEAR}
          fixedMember={{ name: creatingFor.name, email: creatingFor.email, planName: creatingFor.referencePlan }}
          open
          onOpenChange={(open) => !open && setCreatingFor(null)}
          onCreate={() => setMembers((list) => list.filter((x) => x.id !== creatingFor.id))}
        />
      )}
    </div>
  )
}
