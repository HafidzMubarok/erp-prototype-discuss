import { routeMetadata } from "@/lib/nav"
import { AksesApiContent } from "./_components/akses-api-content"

export const metadata = routeMetadata("/settings/akses-api")

export default function AksesApiPage() {
  return <AksesApiContent />
}
