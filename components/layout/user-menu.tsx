"use client"

import Link from "next/link"
import { RiExpandUpDownLine, RiLogoutBoxRLine, RiUser3Line } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { UserAvatar } from "@/components/layout/user-avatar"
import { currentAdmin } from "@/lib/mock/admin"

function UserMenuItems() {
  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuLabel className="flex items-center gap-2 py-1.5 font-normal text-foreground">
          <UserAvatar name={currentAdmin.name} />
          <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{currentAdmin.name}</span>
            <span className="truncate text-xs text-muted-foreground">{currentAdmin.email}</span>
          </div>
        </DropdownMenuLabel>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem disabled>
          <RiUser3Line />
          {currentAdmin.role}
        </DropdownMenuItem>
        {/* Prototype: there is no session, "Keluar" only opens the login screen. */}
        <DropdownMenuItem render={<Link href="/login" />}>
          <RiLogoutBoxRLine />
          Keluar
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </>
  )
}

/** User card at the bottom of the sidebar, as in the source back-office. */
export function SidebarUserMenu() {
  const { isMobile } = useSidebar()
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="data-popup-open:bg-sidebar-accent" />}>
            <UserAvatar name={currentAdmin.name} className="[&_[data-slot=avatar-fallback]]:bg-sidebar-accent [&_[data-slot=avatar-fallback]]:text-sidebar-accent-foreground" />
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{currentAdmin.name}</span>
              <span className="truncate text-xs text-sidebar-foreground/70">{currentAdmin.email}</span>
            </div>
            <RiExpandUpDownLine className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isMobile ? "top" : "right"} align="end" className="w-64">
            <UserMenuItems />
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

/** Avatar button in the header; the only user menu reachable on mobile without opening the sheet. */
export function HeaderUserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full" aria-label="Menu pengguna" />}>
        <UserAvatar name={currentAdmin.name} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <UserMenuItems />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
