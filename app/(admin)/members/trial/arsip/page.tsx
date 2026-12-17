import { Suspense } from "react"

import { routeMetadata } from "@/lib/nav"
import { TrialArchive } from "../_components/trial-archive"

export const metadata = routeMetadata("/members/trial/arsip")

export default function Page() {
  // The filters live in the query string (useSearchParams), which needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <TrialArchive />
    </Suspense>
  )
}
