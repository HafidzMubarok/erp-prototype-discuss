import { routeMetadata } from "@/lib/nav"
import { CourierForm } from "../_components/courier-form"

export const metadata = routeMetadata("/couriers/create")

export default function Page() {
  return <CourierForm mode="create" />
}
