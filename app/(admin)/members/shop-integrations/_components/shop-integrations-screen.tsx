"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { IntegrationTable } from "./integration-table"
import type { IntegrationStatus } from "@/lib/mock/shop-integrations"

const STATUSES: IntegrationStatus[] = ["expired", "expiring", "sync-stalled"]

function Content() {
  // Incoming link from the dashboard cards: ?status=expired|expiring|sync-stalled preselects the tab.
  const param = useSearchParams().get("status")
  const initialStatus = STATUSES.find((s) => s === param) ?? "all"
  return <IntegrationTable key={initialStatus} initialStatus={initialStatus} />
}

/** Integrasi Toko: problem integrations of paying and trial members, filtered by status and marketplace. */
export function ShopIntegrationsScreen() {
  return (
    <PageContainer>
      <PageHeader title="Integrasi Toko" />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Content />
      </Suspense>
    </PageContainer>
  )
}
