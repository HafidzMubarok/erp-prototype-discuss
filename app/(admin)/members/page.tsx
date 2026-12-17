import { Suspense } from "react"

import { routeMetadata } from "@/lib/nav"
import { MemberList } from "./_components/member-list"

export const metadata = routeMetadata("/members")

export default function Page() {
  // The list reads its filters from the query string, so it needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <MemberList />
    </Suspense>
  )
}
