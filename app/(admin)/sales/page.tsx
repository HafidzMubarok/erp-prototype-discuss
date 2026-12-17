import { routeMetadata } from "@/lib/nav"
import { SalesScreen } from "./_components/sales-screen"

export const metadata = routeMetadata("/sales")

export default function Page() {
  return <SalesScreen />
}
