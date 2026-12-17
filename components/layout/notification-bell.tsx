"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { RiNotification3Line } from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { formatRelativeTime } from "@/lib/format"
import { notifications as mockNotifications, type AppNotification } from "@/lib/mock/notifications"
import { cn } from "@/lib/utils"

/** Notification list from mock data. Read state lives in component state only (resets on reload). */
export function NotificationBell() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<AppNotification[]>(mockNotifications)
  const unreadCount = items.filter((item) => !item.isRead).length

  function markRead(id?: string) {
    setItems((prev) => prev.map((item) => (id === undefined || item.id === id ? { ...item, isRead: true } : item)))
  }

  function handleClick(item: AppNotification) {
    markRead(item.id)
    if (item.href) {
      setOpen(false)
      router.push(item.href)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button variant="outline" size="icon" className="relative bg-card" aria-label={`Notifikasi, ${unreadCount} belum dibaca`} />}
      >
        <RiNotification3Line />
        {unreadCount > 0 && (
          <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 bg-highlight px-1 text-[0.625rem] text-highlight-foreground">
            {unreadCount > 99 ? "99+" : unreadCount}
          </Badge>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(24rem,calc(100vw-1rem))] gap-0 p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="text-sm font-semibold">Notifikasi</span>
          {unreadCount > 0 && (
            <Button variant="ghost" size="xs" onClick={() => markRead()}>
              Tandai semua dibaca
            </Button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {items.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">Tidak ada notifikasi</p>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleClick(item)}
                className="flex w-full items-start gap-3 border-b px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-muted/60"
              >
                <span
                  aria-hidden
                  className={cn("mt-1.5 size-2 shrink-0 rounded-full", item.isRead ? "bg-transparent" : "bg-highlight")}
                />
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-sm leading-snug", !item.isRead && "font-medium")}>{item.message}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{formatRelativeTime(item.createdAt)}</span>
                </span>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
