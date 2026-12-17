import type { Metadata } from "next"

import { LoginCard } from "./_components/login-card"

export const metadata: Metadata = { title: "Masuk" }

export default function LoginPage() {
  return <LoginCard />
}
