import { routeMetadata } from "@/lib/nav"
import { MemberCalendar } from "../_components/member-calendar"

export const metadata = routeMetadata("/members/kalender")

export default function Page() {
  return <MemberCalendar />
}
