import { routeMetadata } from "@/lib/nav"
import { CalendarView } from "../_components/calendar-view"

export const metadata = routeMetadata("/keuangan/billing/calendar")

export default function Page() {
  return <CalendarView />
}
