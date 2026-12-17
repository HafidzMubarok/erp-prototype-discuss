import { Suspense } from "react"

import { routeMetadata } from "@/lib/nav"
import { TrialMonitoring } from "./_components/trial-monitoring"

export const metadata = routeMetadata("/members/trial")

export default function Page() {
  // The filters live in the query string (useSearchParams), which needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <TrialMonitoring />
    </Suspense>
  )
}
