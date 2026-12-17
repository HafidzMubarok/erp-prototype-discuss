import { routeMetadata } from "@/lib/nav"
import { PartnerScreen } from "./_components/partner-screen"

export const metadata = routeMetadata("/marketing/partner")

export default function Page() {
  return <PartnerScreen />
}
