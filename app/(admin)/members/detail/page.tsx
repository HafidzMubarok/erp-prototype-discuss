import { Suspense } from "react"

import { routeMetadata } from "@/lib/nav"
import { MemberDetail } from "../_components/member-detail"

export const metadata = routeMetadata("/members/detail")

export default function Page() {
  // The member comes from `?source_id=` (read on the client), so the screen needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <MemberDetail />
    </Suspense>
  )
}
