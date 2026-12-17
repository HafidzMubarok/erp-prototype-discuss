import { routeMetadata } from "@/lib/nav"
import { MemberCreate } from "../_components/member-create"

export const metadata = routeMetadata("/members/create")

export default function Page() {
  return <MemberCreate />
}
