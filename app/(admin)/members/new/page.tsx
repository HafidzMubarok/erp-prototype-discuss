import { Suspense } from "react"

import { routeMetadata } from "@/lib/nav"
import { MemberNewList } from "../_components/member-new-list"

export const metadata = routeMetadata("/members/new")

export default function Page() {
  // The list reads its filters from the query string (`?training=`, `?status=`, `?integration=`).
  return (
    <Suspense fallback={null}>
      <MemberNewList />
    </Suspense>
  )
}
