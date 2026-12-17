"use client"

import { useSyncExternalStore } from "react"
import { RiMoonLine, RiSunLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { getTheme, setTheme, subscribeTheme } from "@/lib/theme"

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "light" as const)
  const next = theme === "dark" ? "light" : "dark"
  const label = theme === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap"

  return (
    <Button variant="outline" size="icon" className="bg-card" onClick={() => setTheme(next)} aria-label={label} title={label}>
      {theme === "dark" ? <RiSunLine /> : <RiMoonLine />}
    </Button>
  )
}
