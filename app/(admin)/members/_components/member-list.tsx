"use client"

import { useMemo } from "react"
import Link from "next/link"
import { RiAddLine, RiEyeLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import {
  countBy,
  formatDay,
  formatDaysAgo,
  MOCK_TODAY,
  members,
  PLAN_NAMES,
  SOURCE_LABEL,
  statusOf,
  SUBSCRIPTION_LABEL,
} from "@/lib/mock/members"
import {
  EditMemberButton,
  EmptyRows,
  FilterGroup,
  FilterTabs,
  IntegrationCell,
  MemberStatusBadge,
  memberDetailHref,
  RouteTabs,
  RowsPerPage,
  SearchBox,
  TablePager,
} from "./member-ui"
import { useUrlFilters } from "./use-url-filters"

const DEFAULTS = {
  search: "",
  status: "all",
  source: "all",
  plan: "all",
  subscriptionType: "all",
  expiredFrom: "",
  expiredTo: "",
  scanFrom: "",
  scanTo: "",
  page: 1,
  pageSize: 10,
}

const STATUS_OPTIONS = [
  { key: "all", label: "Semua" },
  { key: "active", label: "Aktif" },
  { key: "inactive", label: "Tidak aktif" },
  { key: "expired", label: "Expired" },
]
const SOURCE_OPTIONS = [{ key: "all", label: "Semua" }, ...(["legacyApp", "currentApp"] as const).map((key) => ({ key, label: SOURCE_LABEL[key] }))]
const PLAN_OPTIONS = [{ key: "all", label: "Semua" }, ...PLAN_NAMES.map((name) => ({ key: name, label: name }))]
const SUBSCRIPTION_OPTIONS = [
  { key: "all", label: "Semua" },
  { key: "BULANAN", label: "Bulanan" },
  { key: "TAHUNAN", label: "Tahunan" },
  { key: "TRIAL", label: "Trial" },
  { key: "EMPTY", label: "Belum dipilih" },
]

export const MEMBER_TABS = [
  { href: "/members", label: "Daftar", exact: true },
  { href: "/members/kalender", label: "Kalender" },
]

export function MemberList() {
  const { values, update } = useUrlFilters(DEFAULTS)

  const counts = useMemo(
    () => ({
      status: { ...countBy(members, (m) => statusOf(m)), all: members.length },
      source: { ...countBy(members, (m) => m.source), all: members.length },
      plan: { ...countBy(members, (m) => m.plan), all: members.length },
      subscription: { ...countBy(members, (m) => m.subscriptionType ?? "EMPTY"), all: members.length },
    }),
    [],
  )

  const filtered = useMemo(() => {
    const q = values.search.trim().toLowerCase()
    return members.filter((m) => {
      if (values.status !== "all" && statusOf(m) !== values.status) return false
      if (values.source !== "all" && m.source !== values.source) return false
      if (values.plan !== "all" && m.plan !== values.plan) return false
      if (values.subscriptionType !== "all" && (m.subscriptionType ?? "EMPTY") !== values.subscriptionType) return false
      if (values.expiredFrom && m.expiredAt < values.expiredFrom) return false
      if (values.expiredTo && m.expiredAt > values.expiredTo) return false
      if (values.scanFrom && (!m.lastScan || m.lastScan < values.scanFrom)) return false
      if (values.scanTo && (!m.lastScan || m.lastScan > values.scanTo)) return false
      if (q && !`${m.name} ${m.email} ${m.phone}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [values])

  const pageRows = filtered.slice((values.page - 1) * values.pageSize, values.page * values.pageSize)
  const hasDateFilter = Boolean(values.expiredFrom || values.expiredTo || values.scanFrom || values.scanTo)

  return (
    <PageContainer>
      <PageHeader
        title="Member"
        description="Semua member berlangganan dari Aplikasi Lama dan Aplikasi Baru."
        actions={
          <Button nativeButton={false} render={<Link href="/members/create" />}>
            <RiAddLine />
            Tambah Member
          </Button>
        }
      />
      <RouteTabs tabs={MEMBER_TABS} />

      <Card className="gap-0 py-0">
        <div className="flex flex-col gap-3 p-4">
          <div className="grid gap-3 lg:grid-cols-2">
            <FilterGroup title="Status">
              <FilterTabs label="Status" options={STATUS_OPTIONS} value={values.status} onChange={(v) => update({ status: v })} counts={counts.status} />
            </FilterGroup>
            <FilterGroup title="Versi aplikasi">
              <FilterTabs label="Versi aplikasi" options={SOURCE_OPTIONS} value={values.source} onChange={(v) => update({ source: v })} counts={counts.source} />
            </FilterGroup>
            <FilterGroup title="Paket">
              <FilterTabs label="Paket" options={PLAN_OPTIONS} value={values.plan} onChange={(v) => update({ plan: v })} counts={counts.plan} />
            </FilterGroup>
            <FilterGroup title="Langganan">
              <FilterTabs label="Langganan" options={SUBSCRIPTION_OPTIONS} value={values.subscriptionType} onChange={(v) => update({ subscriptionType: v })} counts={counts.subscription} />
            </FilterGroup>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <DateField label="Expired dari" value={values.expiredFrom} onChange={(v) => update({ expiredFrom: v })} />
            <DateField label="Expired sampai" value={values.expiredTo} onChange={(v) => update({ expiredTo: v })} />
            <DateField label="Scan terakhir dari" value={values.scanFrom} max={MOCK_TODAY} onChange={(v) => update({ scanFrom: v })} />
            <DateField label="Scan terakhir sampai" value={values.scanTo} max={MOCK_TODAY} onChange={(v) => update({ scanTo: v })} />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchBox value={values.search} onChange={(v) => update({ search: v })} placeholder="Cari nama, email, atau telepon..." />
            <div className="flex gap-2 sm:ml-auto">
              {hasDateFilter && (
                <Button variant="ghost" onClick={() => update({ expiredFrom: "", expiredTo: "", scanFrom: "", scanTo: "" })}>
                  Reset tanggal
                </Button>
              )}
              <RowsPerPage value={values.pageSize} onChange={(size) => update({ pageSize: size })} />
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12 text-center">No</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Paket</TableHead>
              <TableHead>Versi</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>Telepon</TableHead>
              <TableHead>Langganan</TableHead>
              <TableHead>Expired</TableHead>
              <TableHead>Terakhir Scan</TableHead>
              <TableHead>Integrasi</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.length === 0 && <EmptyRows colSpan={12} />}
            {pageRows.map((m, index) => (
              <TableRow key={m.id}>
                <TableCell className="text-center">{(values.page - 1) * values.pageSize + index + 1}</TableCell>
                <TableCell>{m.email}</TableCell>
                <TableCell>{m.plan}</TableCell>
                <TableCell className="whitespace-nowrap">{SOURCE_LABEL[m.source]}</TableCell>
                <TableCell className="min-w-44 whitespace-normal">{m.name}</TableCell>
                <TableCell className="whitespace-nowrap">{m.phone}</TableCell>
                <TableCell>{m.subscriptionType ? SUBSCRIPTION_LABEL[m.subscriptionType] : "-"}</TableCell>
                <TableCell className="whitespace-nowrap">{formatDay(m.expiredAt)}</TableCell>
                <TableCell className="whitespace-nowrap">
                  {m.lastScan ? (
                    <div className="flex flex-col">
                      <span>{formatDay(m.lastScan)}</span>
                      <span className="text-xs text-muted-foreground">{formatDaysAgo(m.lastScan)}</span>
                    </div>
                  ) : (
                    "Belum scan"
                  )}
                </TableCell>
                <TableCell>
                  <IntegrationCell marketplaces={m.integrated} />
                </TableCell>
                <TableCell>
                  <MemberStatusBadge status={statusOf(m)} />
                </TableCell>
                <TableCell>
                  <div className="flex gap-1.5">
                    <EditMemberButton id={m.id} source={m.source} />
                    <Button variant="outline" size="icon-sm" nativeButton={false} render={<Link href={memberDetailHref(m.id, m.source)} aria-label="Lihat detail" title="Lihat detail" />}>
                      <RiEyeLine />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePager page={values.page} pageSize={values.pageSize} total={filtered.length} onPage={(page) => update({ page })} />
      </Card>
    </PageContainer>
  )
}

function DateField({ label, value, onChange, max }: { label: string; value: string; onChange: (value: string) => void; max?: string }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
      {label}
      <Input type="date" value={value} max={max} onChange={(e) => onChange(e.target.value)} className="text-foreground" />
    </label>
  )
}
