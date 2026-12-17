import { Suspense } from "react"

import { routeMetadata } from "@/lib/nav"
import { RetensiTrial } from "../../_components/retensi-trial"

export const metadata = routeMetadata("/members/retensi/trial")

export default function Page() {
  // The list reads its filters from the query string, so it needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <RetensiTrial />
    </Suspense>
  )
}
