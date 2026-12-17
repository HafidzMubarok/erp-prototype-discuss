import { routeMetadata } from "@/lib/nav"
import { ShopIntegrationsScreen } from "./_components/shop-integrations-screen"

export const metadata = routeMetadata("/members/shop-integrations")

export default function Page() {
  return <ShopIntegrationsScreen />
}
