import { routeMetadata } from "@/lib/nav"
import { ChecklistScreen } from "./_components/checklist-screen"

export const metadata = routeMetadata("/checklist-rutin")

export default function Page() {
  return <ChecklistScreen />
}
