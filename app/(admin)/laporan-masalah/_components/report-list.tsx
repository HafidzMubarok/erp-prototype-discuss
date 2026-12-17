"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { RiInboxLine, RiSearchLine } from "@remixicon/react"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { formatRelativeTime } from "@/lib/format"
import { issueReports } from "@/lib/mock/laporan-masalah"
import { TICKET_PRIORITIES, priorityLabel } from "@/lib/mock/tickets"
import { PriorityBadge } from "@/app/(admin)/tickets/_components/badges"
import { OptionSelect } from "@/app/(admin)/tickets/_components/option-select"

const ALL = "all"
const priorityOptions = [{ value: ALL, label: "Semua Prioritas" }, ...TICKET_PRIORITIES.map((p) => ({ value: p, label: priorityLabel[p] }))]
const categoryOptions = [
  { value: ALL, label: "Semua Kategori" },
  ...Array.from(new Set(issueReports.map((r) => r.category))).map((c) => ({ value: c, label: c })),
]

export function ReportList() {
  const [search, setSearch] = useState("")
  const [priority, setPriority] = useState(ALL)
  const [category, setCategory] = useState(ALL)

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return issueReports
      .filter(
        (r) =>
          (priority === ALL || r.priority === priority) &&
          (category === ALL || r.category === category) &&
          (q === "" || r.title.toLowerCase().includes(q) || r.id.toLowerCase().includes(q))
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [search, priority, category])

  const hasFilter = search !== "" || priority !== ALL || category !== ALL

  return (
    <PageContainer>
      <PageHeader
        title="Laporan Masalah"
        description="Masalah yang dilaporkan tim CS dan member, beserta member terdampak dan tiket terkait."
      />

      <Card className="min-w-0 gap-4 p-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="relative min-w-0">
            <RiSearchLine className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" />
            <Input
              className="bg-card pl-8"
              placeholder="Cari judul atau ID laporan..."
              aria-label="Cari laporan"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <OptionSelect options={priorityOptions} value={priority} onChange={setPriority} ariaLabel="Filter prioritas" />
          <OptionSelect options={categoryOptions} value={category} onChange={setCategory} ariaLabel="Filter kategori" />
        </div>
        {hasFilter && (
          <div>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => {
                setSearch("")
                setPriority(ALL)
                setCategory(ALL)
              }}
            >
              Reset filter
            </Button>
          </div>
        )}

        <div className="overflow-x-auto rounded-lg border">
          <Table className="min-w-[52rem]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">ID</TableHead>
                <TableHead>Judul</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Prioritas</TableHead>
                <TableHead>Fitur</TableHead>
                <TableHead className="text-right">Member</TableHead>
                <TableHead className="text-right">Laporan</TableHead>
                <TableHead>Terakhir</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8}>
                    <Empty className="border-0 py-10">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <RiInboxLine />
                        </EmptyMedia>
                        <EmptyTitle>Tidak ada laporan</EmptyTitle>
                        <EmptyDescription>Tidak ada laporan yang cocok dengan filter ini.</EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">{r.id}</TableCell>
                    <TableCell className="max-w-80">
                      <Link href={`/laporan-masalah/${r.id}`} className="block truncate font-medium hover:underline" title={r.title}>
                        {r.title}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-normal">
                        {r.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <PriorityBadge priority={r.priority} />
                    </TableCell>
                    <TableCell className="text-sm">{r.feature ?? "-"}</TableCell>
                    <TableCell className="text-right tabular-nums">{r.memberCount ?? "-"}</TableCell>
                    <TableCell className="text-right tabular-nums">{r.reportCount}x</TableCell>
                    <TableCell className="text-xs whitespace-nowrap text-muted-foreground">{formatRelativeTime(r.updatedAt)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <p className="text-xs text-muted-foreground">{rows.length} laporan</p>
      </Card>
    </PageContainer>
  )
}
