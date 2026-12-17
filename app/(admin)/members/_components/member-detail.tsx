"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { RiArrowLeftLine, RiBankCardLine, RiCalendarLine, RiHome4Line, RiMailLine, RiPencilLine, RiPhoneLine, RiShieldCheckLine } from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageContainer } from "@/components/layout/page-header"
import { StatusBadge } from "@/components/layout/status-badge"
import { formatDay, MARKETPLACE_LABEL, findMember, shopIntegrationsOf, dayDiff, SOURCE_LABEL, statusOf, SUBSCRIPTION_LABEL, type Member, type ShopIntegration } from "@/lib/mock/members"
import { memberEditHref, MemberStatusBadge } from "./member-ui"
import { ScanActivityCard } from "./scan-activity"

function Header({ actions }: { actions?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <Button variant="ghost" size="icon" aria-label="Kembali ke daftar member" title="Kembali" nativeButton={false} render={<Link href="/members" />}>
          <RiArrowLeftLine />
        </Button>
        <h1 className="truncate text-2xl font-bold tracking-tight">Detail Member</h1>
      </div>
      {actions}
    </div>
  )
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-1 py-6 text-center">
        <span className="text-lg font-semibold">{title}</span>
        <span className="text-sm text-muted-foreground">{text}</span>
      </CardContent>
    </Card>
  )
}

export function MemberDetail() {
  const params = useSearchParams()
  const id = params.get("source_id")
  const member = findMember(id)

  if (!id) {
    return (
      <PageContainer>
        <Header />
        <Notice title="Member belum dipilih" text="Buka halaman ini dari daftar Member (parameter source_id tidak ada)." />
      </PageContainer>
    )
  }
  if (!member) {
    return (
      <PageContainer>
        <Header />
        <Notice title="Member tidak ditemukan" text="Member ini mungkin sudah dihapus atau ID-nya tidak valid." />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <Header
        actions={
          <Button variant="outline" className="shrink-0" nativeButton={false} render={<Link href={memberEditHref(member.id, member.source)} />}>
            <RiPencilLine />
            Edit
          </Button>
        }
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ProfileCard member={member} />
        <div className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-1">
              <span className="text-xl font-semibold">Terakhir Scan</span>
              <span className="text-2xl">{member.lastScan ? formatDay(member.lastScan) : "Belum scan"}</span>
              {member.lastScan && <span className="text-sm text-muted-foreground">{dayDiff(member.lastScan) === 0 ? "Hari ini" : `${dayDiff(member.lastScan)} hari lalu`}</span>}
            </CardContent>
          </Card>
          <ScanActivityCard member={member} />
        </div>
      </div>
      {/* Marketplace integrations only exist in the new app. */}
      {member.source !== "legacyApp" && <ShopIntegrationsCard member={member} />}
    </PageContainer>
  )
}

function Row({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 items-center gap-2 border-b px-2 py-3 last:border-0 sm:px-5">
      <div className="flex items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0">
        {icon}
        <span>{title}</span>
      </div>
      <div className="min-w-0 break-words">{children}</div>
    </div>
  )
}

function ProfileCard({ member }: { member: Member }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Detail Profil</h2>
        <div className="flex flex-col gap-1 rounded-lg bg-muted p-4">
          <span className="text-xl font-bold">{member.name}</span>
          <span>{member.plan}</span>
          <div>
            <Badge>{SOURCE_LABEL[member.source]}</Badge>
          </div>
        </div>
        <div className="flex flex-col">
          <Row title="Email Akun" icon={<RiMailLine />}>
            {member.email}
          </Row>
          <Row title="Telepon" icon={<RiPhoneLine />}>
            {member.phone}
          </Row>
          <Row title="Alamat" icon={<RiHome4Line />}>
            {member.address}
          </Row>
          <Row title="Tipe Langganan" icon={<RiBankCardLine />}>
            {member.subscriptionType ? SUBSCRIPTION_LABEL[member.subscriptionType] : "-"}
          </Row>
          <Row title="Status" icon={<RiShieldCheckLine />}>
            <MemberStatusBadge status={statusOf(member)} />
          </Row>
          <Row title="Expired" icon={<RiCalendarLine />}>
            {formatDay(member.expiredAt)}
          </Row>
        </div>
      </CardContent>
    </Card>
  )
}

const SHOP_STATUS: Record<ShopIntegration["status"], { tone: "success" | "warning" | "danger"; label: string }> = {
  active: { tone: "success", label: "Aktif" },
  expiring: { tone: "warning", label: "Akan expired" },
  expired: { tone: "danger", label: "Expired" },
}

function ShopIntegrationsCard({ member }: { member: Member }) {
  const items = shopIntegrationsOf(member)
  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <span className="text-xl font-semibold">Integrasi Toko</span>
        {items.length === 0 ? (
          <span className="text-sm text-muted-foreground">Member ini belum mengintegrasikan toko marketplace.</span>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Marketplace</TableHead>
                <TableHead>Toko</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expired</TableHead>
                <TableHead>Sinkron Terakhir</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => {
                const days = dayDiff(item.expiredAt) * -1
                const { tone, label } = SHOP_STATUS[item.status]
                return (
                  <TableRow key={item.id}>
                    <TableCell className="whitespace-nowrap">{MARKETPLACE_LABEL[item.marketplace]}</TableCell>
                    <TableCell className="whitespace-normal">{item.shop}</TableCell>
                    <TableCell>
                      <StatusBadge tone={tone}>{label}</StatusBadge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="flex flex-col">
                        <span>{formatDay(item.expiredAt)}</span>
                        <span className="text-xs text-muted-foreground">{days >= 0 ? `sisa ${days} hari` : `lewat ${-days} hari`}</span>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{formatDay(item.lastSync)}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
