import { routeMetadata } from "@/lib/nav"
import { OrganikScreen } from "./_components/organik-screen"

export const metadata = routeMetadata("/marketing/organik")

export default function Page() {
  return <OrganikScreen />
}
