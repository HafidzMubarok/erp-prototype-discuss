import { routeMetadata } from "@/lib/nav"
import { OnboardingScreen } from "./_components/onboarding-screen"

export const metadata = routeMetadata("/onboarding")

export default function Page() {
  return <OnboardingScreen />
}
