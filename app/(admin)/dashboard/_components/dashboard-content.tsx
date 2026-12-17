"use client"

import { useState } from "react"
import { RiGroupLine, RiLineChartLine, RiLinkUnlinkM, RiRefreshLine, RiRocketLine, RiUserAddLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { StatCard, StatGrid } from "@/components/layout/stat-card"
import { formatNumber, formatPercent } from "@/lib/format"
import { MOCK_NOW } from "@/lib/mock/clock"
import {
  membersByPeriod,
  newMemberSummary,
  salesByPeriod,
  shopIntegrationSummary,
  TRIAL_WINDOW_DAYS,
  trialSummary,
  type PeriodKey,
} from "@/lib/mock/dashboard"
import { APP_NAME } from "@/components/layout/brand"
import { DashboardSection } from "./dashboard-section"
import { FinanceSummarySection } from "./finance-summary"
import { PeriodSelect } from "./period-select"

const timeFormat = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" })

const ratio = (part: number, total: number) => (total ? part / total : 0)

export function DashboardContent() {
  const [leadPeriod, setLeadPeriod] = useState<PeriodKey>("all")
  const [expiredPeriod, setExpiredPeriod] = useState<PeriodKey>("all")
  // Prototype: "Refresh" only updates the timestamp, the mock figures never change.
  const [updatedAt, setUpdatedAt] = useState(MOCK_NOW)

  const sales = salesByPeriod[leadPeriod]
  const members = membersByPeriod[expiredPeriod]
  const trial = trialSummary
  const newMember = newMemberSummary

  return (
    <PageContainer>
      <PageHeader
        title="Dashboard"
        description={
          <>
            Ringkasan data {APP_NAME} (data contoh). Diperbarui pukul {timeFormat.format(updatedAt)}.
          </>
        }
        actions={
          <Button onClick={() => setUpdatedAt(new Date())}>
            <RiRefreshLine />
            Refresh
          </Button>
        }
      />

      <DashboardSection
        icon={<RiLineChartLine />}
        title="Sales"
        filter={<PeriodSelect prefix="Lead" value={leadPeriod} onChange={setLeadPeriod} />}
      >
        <StatGrid>
          <StatCard tone="primary" label="Total" value={formatNumber(sales.total)} subLabel="Semua lead aktif" icon={<RiLineChartLine />} href="/sales" />
          <StatCard label="New" value={formatNumber(sales.new)} subLabel="Lead baru masuk" />
          <StatCard label="Qualified" value={formatNumber(sales.qualified)} subLabel="Siap follow-up" />
          <StatCard label="Edukasi" value={formatNumber(sales.edukasi)} subLabel="Dalam edukasi" />
          <StatCard label="Trial" value={formatNumber(sales.trial)} subLabel="Baru daftar" />
          <StatCard label="Follow Up" value={formatNumber(sales.followUp)} subLabel="Harga dikirim" />
          <StatCard
            label="Deal"
            value={formatNumber(sales.deal)}
            subLabel={`Konversi ${formatPercent(ratio(sales.deal, sales.total))}`}
            status="success"
          />
          <StatCard
            label="Lost"
            value={formatNumber(sales.lost)}
            subLabel={`Rasio lost ${formatPercent(ratio(sales.lost, sales.total))}`}
            status="danger"
          />
        </StatGrid>
      </DashboardSection>

      {/* Trial and Member Baru have no date filter: both are already a rolling 30-day window. */}
      <DashboardSection icon={<RiRocketLine />} title="Trial">
        <StatGrid>
          <StatCard
            tone="primary"
            label="Total"
            value={formatNumber(trial.total)}
            subLabel={`Daftar ${TRIAL_WINDOW_DAYS} hari terakhir`}
            icon={<RiRocketLine />}
            href="/members/trial"
          />
          {trial.historyActions.map((action) => (
            <StatCard
              key={action.key}
              label={action.label}
              value={formatNumber(action.count)}
              subLabel="History action"
              href={`/members/trial?historyAction=${action.key}`}
            />
          ))}
          <StatCard
            label="Belum Ada History"
            value={formatNumber(trial.noHistory)}
            subLabel="History action"
            href="/members/trial?historyAction=kosong"
          />
        </StatGrid>
      </DashboardSection>

      <DashboardSection icon={<RiUserAddLine />} title="Member Baru">
        <StatGrid>
          <StatCard
            tone="primary"
            label="Total"
            value={formatNumber(newMember.total)}
            subLabel="Semua member baru"
            icon={<RiUserAddLine />}
            href="/members/new"
          />
          <StatCard label="Belum Training" value={formatNumber(newMember.untrained)} subLabel="Training" href="/members/new?training=untrained" />
          <StatCard label="Sudah Training" value={formatNumber(newMember.trained)} subLabel="Training" href="/members/new?training=trained" />
          <StatCard
            label="Aktif"
            value={formatNumber(newMember.active)}
            subLabel="Status scan (belum expired)"
            status="success"
            href="/members/new?status=active"
          />
          <StatCard
            label="Tidak aktif"
            value={formatNumber(newMember.inactive)}
            subLabel="Status scan (belum expired)"
            status="warning"
            href="/members/new?status=inactive"
          />
          <StatCard label="Integrasi" value={formatNumber(newMember.integrated)} subLabel="Terhubung marketplace" href="/members/new?integration=integrated" />
          <StatCard label="Manual" value={formatNumber(newMember.manual)} subLabel="Input pesanan manual" href="/members/new?integration=manual" />
        </StatGrid>
      </DashboardSection>

      <DashboardSection
        icon={<RiGroupLine />}
        title="Member"
        filter={<PeriodSelect prefix="Expired" value={expiredPeriod} onChange={setExpiredPeriod} />}
      >
        <StatGrid>
          <StatCard tone="primary" label="Total" value={formatNumber(members.total)} subLabel="Semua member" icon={<RiGroupLine />} href="/members" />
          <StatCard label="Member Aktif" value={formatNumber(members.active)} subLabel="Berbayar, aktif scan" status="success" />
          <StatCard label="Aplikasi Lama" value={formatNumber(members.legacyApp)} subLabel="Aktif berbayar, versi lama" />
          <StatCard label="Aplikasi Baru" value={formatNumber(members.currentApp)} subLabel="Aktif berbayar, versi baru" />
          <StatCard label="Basic" value={formatNumber(members.basic)} subLabel="Paket Basic" />
          <StatCard label="Standar + Pro" value={formatNumber(members.standarPro)} subLabel="Paket menengah" />
          <StatCard label="Premium + Enterprise" value={formatNumber(members.premiumEnterprise)} subLabel="Paket premium" />
          <StatCard
            label="Tidak aktif"
            value={formatNumber(members.inactive)}
            subLabel="Berbayar, tidak scan > 3 hari"
            status="warning"
          />
          <StatCard label="Expired" value={formatNumber(members.expired)} subLabel="Perlu perpanjangan" status="danger" />
        </StatGrid>
      </DashboardSection>

      <DashboardSection icon={<RiLinkUnlinkM />} title="Integrasi Toko">
        <StatGrid>
          <StatCard
            label="Expired"
            status="danger"
            value={formatNumber(shopIntegrationSummary.expired)}
            subLabel="Token integrasi sudah lewat"
            href="/members/shop-integrations?status=expired"
          />
          <StatCard
            label="Akan expired"
            status="warning"
            value={formatNumber(shopIntegrationSummary.expiring)}
            subLabel={`Dalam ${shopIntegrationSummary.expiringDays} hari`}
            href="/members/shop-integrations?status=expiring"
          />
          <StatCard
            label="Sinkron macet"
            status="neutral"
            value={formatNumber(shopIntegrationSummary.syncStalled)}
            subLabel={`Tidak sinkron > ${shopIntegrationSummary.syncStalledDays} hari`}
            href="/members/shop-integrations?status=sync-stalled"
          />
        </StatGrid>
      </DashboardSection>

      <FinanceSummarySection />
    </PageContainer>
  )
}
