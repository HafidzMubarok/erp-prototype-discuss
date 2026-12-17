import { redirect } from "next/navigation"

// Retensi opens on its first tab, like the source.
export default function Page() {
  redirect("/members/retensi/active")
}
