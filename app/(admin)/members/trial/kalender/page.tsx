import { Suspense } from "react"

import { routeMetadata } from "@/lib/nav"
import { TrialCalendar } from "../_components/trial-calendar"

export const metadata = routeMetadata("/members/trial/kalender")

export default function Page() {
  // The filters live in the query string (useSearchParams), which needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <TrialCalendar />
    </Suspense>
  )
}
