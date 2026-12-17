import { Suspense } from "react"

import { routeMetadata } from "@/lib/nav"
import { RetensiActive } from "../../_components/retensi-active"

export const metadata = routeMetadata("/members/retensi/active")

export default function Page() {
  // The list reads its filters from the query string, so it needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <RetensiActive />
    </Suspense>
  )
}
