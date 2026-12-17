import { routeMetadata } from "@/lib/nav"
import { AffiliateScreen } from "./_components/affiliate-screen"

export const metadata = routeMetadata("/marketing/affiliate")

export default function Page() {
  return <AffiliateScreen />
}
