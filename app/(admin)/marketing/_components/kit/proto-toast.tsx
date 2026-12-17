"use client"

import { createContext, useCallback, useContext, useRef, useState } from "react"

import { cn } from "@/lib/utils"

/**
 * Small local toast for the P-5 screens (Marketing, Sales, Trial). Prototype behaviour: every
 * "saved / deleted / created" action only shows this message, nothing is stored. A global toaster
 * comes later, then this file can go.
 */
type ToastKind = "success" | "info"
type ToastItem = { id: number; message: string; kind: ToastKind }

const ToastContext = createContext<(message: string, kind?: ToastKind) => void>(() => {})

export function useProtoToast() {
  return useContext(ToastContext)
}

export function ProtoToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const push = useCallback((message: string, kind: ToastKind = "success") => {
    const id = nextId.current++
    setItems((current) => [...current.slice(-2), { id, message, kind }])
    window.setTimeout(() => setItems((current) => current.filter((t) => t.id !== id)), 3500)
  }, [])

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(1rem+var(--bottom-nav-offset,0px))] z-[100] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-4"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className={cn(
              "pointer-events-auto max-w-sm rounded-lg border bg-popover px-3.5 py-2.5 text-sm text-popover-foreground shadow-lg",
              item.kind === "success" && "border-l-4 border-l-highlight",
            )}
          >
            {item.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
