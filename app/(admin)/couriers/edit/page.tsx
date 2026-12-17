import { Suspense } from "react"
import { routeMetadata } from "@/lib/nav"
import { CourierEdit } from "../_components/courier-edit"

export const metadata = routeMetadata("/couriers/edit")

export default function Page() {
  return (
    <Suspense>
      <CourierEdit />
    </Suspense>
  )
}
