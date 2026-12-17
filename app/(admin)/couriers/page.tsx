import { routeMetadata } from "@/lib/nav"
import { CourierList } from "./_components/courier-list"

export const metadata = routeMetadata("/couriers")

export default function Page() {
  return <CourierList />
}
