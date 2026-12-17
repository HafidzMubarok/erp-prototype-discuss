"use client"

import { useCallback, useRef, useState } from "react"
import { RiCheckboxCircleLine, RiErrorWarningLine } from "@remixicon/react"

type Toast = { id: number; message: string; tone: "success" | "error" }

/**
 * Prototype toast: nothing is sent anywhere, actions only show this notice. Returns `notify` and the
 * `toaster` node to render once in the screen.
 */
export function useProtoToast() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)

  const notify = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const id = nextId.current++
    setToasts((prev) => [...prev, { id, message, tone }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000)
  }, [])

  const toaster = (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-[calc(var(--bottom-nav-offset,0px)+1rem)] z-[60] flex flex-col items-center gap-2 sm:items-end">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto flex max-w-sm items-start gap-2 rounded-lg border bg-popover px-3 py-2.5 text-sm text-popover-foreground shadow-lg"
        >
          {toast.tone === "success" ? <RiCheckboxCircleLine className="mt-0.5 size-4 shrink-0" /> : <RiErrorWarningLine className="mt-0.5 size-4 shrink-0 text-destructive" />}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  )

  return { notify, toaster }
}
