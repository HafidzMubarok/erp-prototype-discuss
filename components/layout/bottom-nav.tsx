"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { RiMenuLine, type RemixiconComponentType } from "@remixicon/react"

import { useSidebar } from "@/components/ui/sidebar"
import { activeNavModule, navModule, type RoutePath } from "@/lib/nav"
import { cn } from "@/lib/utils"

type Shortcut = {
  /** Title of the top-level menu item (module) in `lib/nav.ts`; it lights up for every page of that module. */
  module: string
  label: string
  href: RoutePath
  icon: RemixiconComponentType
}

/** Core modules, per the owner (2026-12-17). Icons come from the sidebar so both menus match. */
const shortcuts: Shortcut[] = (
  [
    { module: "Dashboard", label: "Dashboard", href: "/dashboard" },
    { module: "Sales", label: "Sales", href: "/sales" },
    { module: "CRM", label: "CRM", href: "/members" },
    { module: "Keuangan", label: "Keuangan", href: "/keuangan/billing" },
  ] satisfies Omit<Shortcut, "icon">[]
).map((s) => ({ ...s, icon: navModule(s.module).icon ?? RiMenuLine }))

const slotClass =
  "flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[11px] leading-tight font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-5 [&_svg]:shrink-0"

/**
 * Active module: accent background and the amber `highlight` icon, as the sidebar's active entry
 * (the sidebar's own tokens are dark in both themes, so the bar uses their page-surface pair).
 */
const activeClass = "bg-accent text-accent-foreground [&_svg]:text-highlight"

function BottomNavView({ activeModule }: { activeModule?: string }) {
  const { setOpenMobile, openMobile } = useSidebar()

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto flex h-16 max-w-xl items-stretch gap-1 px-2 py-1.5">
        {shortcuts.map((s) => {
          const active = s.module === activeModule
          return (
            <li key={s.module} className="flex flex-1">
              <Link href={s.href} aria-current={active ? "page" : undefined} className={cn(slotClass, active && activeClass)}>
                <s.icon aria-hidden />
                <span className="max-w-full truncate">{s.label}</span>
              </Link>
            </li>
          )
        })}
        <li className="flex flex-1">
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={openMobile}
            onClick={() => setOpenMobile(true)}
            className={slotClass}
          >
            <RiMenuLine aria-hidden />
            <span>Menu</span>
          </button>
        </li>
      </ul>
    </nav>
  )
}

function BottomNavWithPath() {
  const pathname = usePathname()
  return <BottomNavView activeModule={activeNavModule(pathname)?.title} />
}

/**
 * Module shortcuts fixed to the bottom below the shell breakpoint (1024 px); "Menu" opens the
 * sidebar sheet. Pages outside these modules (Marketing, Operasional, Pengaturan) light up none.
 * The pathname is read inside Suspense, like the sidebar menu (see `NavMain`).
 */
export function BottomNav() {
  return (
    <React.Suspense fallback={<BottomNavView />}>
      <BottomNavWithPath />
    </React.Suspense>
  )
}
