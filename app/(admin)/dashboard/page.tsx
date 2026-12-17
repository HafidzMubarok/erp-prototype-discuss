import { routeMetadata } from "@/lib/nav"
import { DashboardContent } from "./_components/dashboard-content"

export const metadata = routeMetadata("/dashboard")

export default function DashboardPage() {
  return <DashboardContent />
}
