import { routeMetadata } from "@/lib/nav"
import { TicketList } from "./_components/ticket-list"

export const metadata = routeMetadata("/tickets")

export default function Page() {
  return <TicketList />
}
