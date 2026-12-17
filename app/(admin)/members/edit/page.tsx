import { Suspense } from "react"

import { routeMetadata } from "@/lib/nav"
import { MemberEdit } from "../_components/member-edit"

export const metadata = routeMetadata("/members/edit")

export default function Page() {
  // The member comes from `?source_id=` (read on the client), so the screen needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <MemberEdit />
    </Suspense>
  )
}
