import { routeMetadata } from "@/lib/nav"
import { TrialCreateForm } from "../_components/trial-create-form"

export const metadata = routeMetadata("/members/trial/create")

export default function Page() {
  return <TrialCreateForm />
}
