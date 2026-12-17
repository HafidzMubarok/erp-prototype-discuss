"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

export type FinanceTab = {
  href: string
  label: string
  icon?: React.ReactNode
  /** Extra paths on which the tab is highlighted (e.g. the section root renders the first tab). */
  alsoActiveOn?: string[]
}

/**
 * Section tabs of Billing and Konversi Trial. Each tab is a route, so every view keeps one URL;
 * the row scrolls on its own on a narrow screen.
 */
export function FinanceTabs({ tabs }: { tabs: FinanceTab[] }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Bagian" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="inline-flex min-w-full gap-1 rounded-lg bg-muted p-[3px] md:min-w-0">
        {tabs.map((tab) => {
          const active = pathname === tab.href || tab.alsoActiveOn?.includes(pathname)
          return (
            <li key={tab.href} className="flex-1 md:flex-none">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors [&_svg]:size-4",
                  active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.icon}
                {tab.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
