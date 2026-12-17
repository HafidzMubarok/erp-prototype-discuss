import { routeMetadata } from "@/lib/nav"
import { PlansContent } from "./_components/plans-content"

export const metadata = routeMetadata("/plans")

export default function PlansPage() {
  return <PlansContent />
}
