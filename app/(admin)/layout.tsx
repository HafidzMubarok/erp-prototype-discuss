import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppHeader } from "@/components/layout/app-header"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { BottomNav } from "@/components/layout/bottom-nav"

/**
 * Admin shell. From 1024 px: sidebar and header. Below 1024 px (`SHELL_BREAKPOINT`): the sidebar is
 * a sheet and the bottom navigation shows. `--bottom-nav-offset` is the space the bar takes (0 from
 * 1024 px); the content and fixed bottom elements (toasts) keep clear of it.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider className="[--bottom-nav-offset:calc(4rem+1px+env(safe-area-inset-bottom))] lg:[--bottom-nav-offset:0px]">
      <AppSidebar />
      <SidebarInset className="min-w-0 pb-(--bottom-nav-offset)">
        <AppHeader />
        {children}
      </SidebarInset>
      <BottomNav />
    </SidebarProvider>
  )
}
