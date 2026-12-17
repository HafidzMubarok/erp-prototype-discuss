import { routeMetadata } from "@/lib/nav"
import { tickets } from "@/lib/mock/tickets"
import { TicketDetail } from "./_components/ticket-detail"

export const metadata = routeMetadata("/tickets/[id]")

export function generateStaticParams() {
  return tickets.map((t) => ({ id: t.id }))
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <TicketDetail id={id} />
}
