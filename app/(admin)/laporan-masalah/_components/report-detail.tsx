"use client"

import Link from "next/link"
import {
  RiArrowLeftLine,
  RiFileSearchLine,
  RiAlertLine,
  RiSendPlaneLine,
  RiTimeLine,
  RiTeamLine,
} from "@remixicon/react"
import { PageContainer } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDateTime, formatRelativeTime } from "@/lib/format"
import { getIssueReport, type ReportMember } from "@/lib/mock/laporan-masalah"
import { getTicket, memberAppLabel } from "@/lib/mock/tickets"
import { PriorityBadge, TicketStatusBadge } from "@/app/(admin)/tickets/_components/badges"

export function ReportDetail({ id }: { id: string }) {
  const report = getIssueReport(id)

  if (!report) {
    return (
      <PageContainer>
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <RiFileSearchLine />
            </EmptyMedia>
            <EmptyTitle>Laporan tidak ditemukan</EmptyTitle>
            <EmptyDescription>Laporan {id} tidak ada.</EmptyDescription>
          </EmptyHeader>
          <Link href="/laporan-masalah" className={buttonVariants({ variant: "outline" })}>
            <RiArrowLeftLine />
            Kembali ke daftar laporan
          </Link>
        </Empty>
      </PageContainer>
    )
  }

  const matched = report.members.filter((m) => m.accountName)
  const unmatched = report.members.filter((m) => !m.accountName)

  return (
    <PageContainer className="gap-6">
      <div className="flex items-start gap-3">
        <Link
          href="/laporan-masalah"
          className={buttonVariants({ variant: "ghost", size: "icon" })}
          aria-label="Kembali ke daftar laporan"
        >
          <RiArrowLeftLine />
        </Link>
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">{report.id}</span>
            <PriorityBadge priority={report.priority} />
            <Badge variant="outline" className="font-normal">
              {report.category}
            </Badge>
            {[report.product, report.feature].filter(Boolean).map((label) => (
              <Badge key={label} variant="outline" className="font-normal">
                {label}
              </Badge>
            ))}
          </div>
          <h1 className="text-xl font-semibold break-words">{report.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
            <h3 className="text-sm font-semibold">Ringkasan</h3>
            <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{report.summary}</p>
          </div>

          <div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold">Member terdampak</h3>
              {report.members.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {report.members.length} member · {matched.length} tercocok ke akun · {unmatched.length} belum tercocok
                </p>
              )}
            </div>
            {report.members.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {report.memberCount
                  ? `Laporan menyebut ${report.memberCount} member, tanpa daftar member.`
                  : "Belum ada member yang dilaporkan untuk laporan ini."}
              </p>
            ) : (
              <div className="overflow-x-auto rounded-md border">
                <Table className="min-w-[40rem]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Akun</TableHead>
                      <TableHead>WhatsApp</TableHead>
                      <TableHead>Toko / kontak</TableHead>
                      <TableHead>Dilaporkan</TableHead>
                      <TableHead>Tiket</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...matched, ...unmatched].map((m) => (
                      <MemberRow key={m.id} member={m} />
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-2.5 rounded-lg border bg-card p-4 text-xs">
            <MetaRow icon={<RiTeamLine className="size-3.5" />} label="Member terdampak" value={report.memberCount === null ? "-" : String(report.memberCount)} />
            <MetaRow
              icon={<RiAlertLine className="size-3.5" />}
              label="Laporan"
              value={`${report.reportCount}x${report.sources.length ? ` (${report.sources.join(", ")})` : ""}`}
            />
            <MetaRow icon={<RiSendPlaneLine className="size-3.5" />} label="Dilaporkan oleh" value={report.createdByName} />
            <MetaRow icon={<RiTimeLine className="size-3.5" />} label="Laporan pertama" value={formatDateTime(report.createdAt)} />
            <MetaRow icon={<RiTimeLine className="size-3.5" />} label="Laporan terakhir" value={formatRelativeTime(report.updatedAt)} />
          </div>

          <div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
            <h4 className="text-sm font-medium">Tiket</h4>
            {report.tickets.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada tiket terkait.</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {report.tickets.map((ref) => {
                  const t = getTicket(ref)
                  return t ? (
                    <Link
                      key={ref}
                      href={`/tickets/${t.id}`}
                      className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 hover:bg-accent"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-muted-foreground">{ref}</p>
                        <p className="truncate text-sm font-medium">{t.title}</p>
                      </div>
                      <TicketStatusBadge status={t.status} className="shrink-0" />
                    </Link>
                  ) : (
                    <div key={ref} className="rounded-md border px-3 py-2">
                      <p className="text-sm">{ref}</p>
                      <p className="text-xs text-muted-foreground">Tiket tidak ditemukan</p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageContainer>
  )
}

function MemberRow({ member: m }: { member: ReportMember }) {
  return (
    <TableRow>
      <TableCell>
        {m.accountName && m.app ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="font-medium">{m.accountName}</span>
            <Badge variant="outline" className="px-1 text-xs">
              {memberAppLabel[m.app]}
            </Badge>
          </span>
        ) : (
          <Badge variant="secondary" className="font-normal">
            Belum tercocok
          </Badge>
        )}
      </TableCell>
      <TableCell className="font-mono text-xs whitespace-nowrap">{m.phone ?? "-"}</TableCell>
      <TableCell>
        <div className="flex flex-col">
          <span>{m.store ?? "-"}</span>
          {m.contactName && <span className="text-xs text-muted-foreground">{m.contactName}</span>}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex flex-col">
          <span className="text-xs">{m.reportedBy.join(", ") || "-"}</span>
          <span className="text-xs text-muted-foreground">{formatRelativeTime(m.lastReportedAt)}</span>
        </div>
      </TableCell>
      <TableCell className="text-xs">
        {m.ticket ? (
          <Link href={`/tickets/${m.ticket}`} className="hover:underline">
            {m.ticket}
          </Link>
        ) : (
          "-"
        )}
      </TableCell>
    </TableRow>
  )
}

function MetaRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 text-muted-foreground">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span className="shrink-0">{label}:</span>
      <span className="min-w-0 break-words text-foreground">{value}</span>
    </div>
  )
}
