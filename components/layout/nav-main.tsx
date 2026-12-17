"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { RiArrowRightSLine } from "@remixicon/react"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import { activeNavHref, type NavItem } from "@/lib/nav"
import { cn } from "@/lib/utils"

/** Amber icon on the active entry: the one accent colour of the theme. */
const activeIconClass = "data-active:[&_svg]:text-sidebar-primary"

function NavGroup({ item, activeHref }: { item: NavItem; activeHref?: string }) {
  const { state, isMobile, setOpenMobile } = useSidebar()
  const children = item.children ?? []
  const containsActive = children.some((child) => child.href === activeHref)
  const [open, setOpen] = React.useState(containsActive)

  // Open the group when navigation lands on one of its children (e.g. from a dashboard link).
  const [prevContainsActive, setPrevContainsActive] = React.useState(containsActive)
  if (containsActive !== prevContainsActive) {
    setPrevContainsActive(containsActive)
    if (containsActive) setOpen(true)
  }

  // Icon-only sidebar: sub-items cannot unfold, so the group opens as a flyout menu instead.
  if (state === "collapsed" && !isMobile) {
    return (
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<SidebarMenuButton isActive={containsActive} className={activeIconClass} aria-label={item.title} />}
          >
            {item.icon && <item.icon />}
            <span>{item.title}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="start" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{item.title}</DropdownMenuLabel>
              {children.map((child) => (
                <DropdownMenuItem
                  key={child.title}
                  className={cn(child.href === activeHref && "font-medium [&_svg]:text-highlight")}
                  render={<Link href={child.href ?? "#"} aria-current={child.href === activeHref ? "page" : undefined} />}
                >
                  {child.icon && <child.icon />}
                  {child.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    )
  }

  return (
    <Collapsible open={open} onOpenChange={setOpen} render={<SidebarMenuItem />}>
      <CollapsibleTrigger render={<SidebarMenuButton isActive={containsActive && !open} className={activeIconClass} />}>
        {item.icon && <item.icon />}
        <span>{item.title}</span>
        <RiArrowRightSLine className={cn("ml-auto transition-transform duration-200", open && "rotate-90")} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>
          {children.map((child) => (
            <SidebarMenuSubItem key={child.title}>
              <SidebarMenuSubButton
                isActive={child.href === activeHref}
                className="data-active:[&>svg]:text-sidebar-primary"
                render={<Link href={child.href ?? "#"} onClick={() => isMobile && setOpenMobile(false)} />}
              >
                {child.icon && <child.icon />}
                <span>{child.title}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  )
}

function NavMainView({ sections, activeHref }: { sections: NavItem[][]; activeHref?: string }) {
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <>
      {sections.map((section, index) => (
        <React.Fragment key={index}>
          {index > 0 && <SidebarSeparator className="mx-0" />}
          <SidebarGroup>
            <SidebarMenu>
              {section.map((item) =>
                item.children?.length ? (
                  <NavGroup key={item.title} item={item} activeHref={activeHref} />
                ) : (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      tooltip={item.title}
                      isActive={item.href === activeHref}
                      className={activeIconClass}
                      render={<Link href={item.href ?? "#"} onClick={() => isMobile && setOpenMobile(false)} />}
                    >
                      {item.icon && <item.icon />}
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ),
              )}
            </SidebarMenu>
          </SidebarGroup>
        </React.Fragment>
      ))}
    </>
  )
}

function NavMainWithPath({ sections }: { sections: NavItem[][] }) {
  const pathname = usePathname()
  return <NavMainView sections={sections} activeHref={activeNavHref(pathname)} />
}

/**
 * Sidebar menu. The pathname is read inside Suspense: with cacheComponents, a page with an unknown
 * dynamic param (e.g. /tickets/[id]) cannot resolve it at build time, and the menu then renders
 * without a highlight until the browser fills it in.
 */
export function NavMain({ sections }: { sections: NavItem[][] }) {
  return (
    <React.Suspense fallback={<NavMainView sections={sections} />}>
      <NavMainWithPath sections={sections} />
    </React.Suspense>
  )
}
