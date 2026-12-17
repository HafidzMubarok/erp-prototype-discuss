import Link from "next/link"
import { RiHammerLine } from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { getRoute, type RoutePath } from "@/lib/nav"

/**
 * Shared placeholder for screens that are not built yet. Each route's `page.tsx` renders this
 * until its owning task replaces the file with the real screen.
 */
export function ComingSoon({ route }: { route: RoutePath }) {
  const { title, owner, standalone } = getRoute(route)

  const body = (
    <Empty className="border border-dashed bg-card">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <RiHammerLine />
        </EmptyMedia>
        <EmptyTitle>Segera hadir</EmptyTitle>
        <EmptyDescription>
          Layar <span className="font-medium text-foreground">{title}</span> sedang disiapkan untuk prototipe ini.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Badge variant="outline">Tugas {owner}</Badge>
        <Button variant="outline" size="sm" render={<Link href="/dashboard" />} nativeButton={false}>
          Kembali ke Dashboard
        </Button>
      </EmptyContent>
    </Empty>
  )

  if (standalone) {
    return <main className="flex min-h-svh items-center justify-center p-4">{body}</main>
  }

  return (
    <PageContainer>
      <PageHeader title={title} />
      {body}
    </PageContainer>
  )
}

