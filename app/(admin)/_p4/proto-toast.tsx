"use client"

import { useEffect, useState } from "react"
import { RiCheckLine, RiCloseLine } from "@remixicon/react"

/**
 * Prototype behaviour: there is no backend, so "save / delete / assign ..." actions call
 * `protoToast(...)` to confirm that the click worked. The layout has no global toaster, so each
 * screen mounts `<ProtoToaster />` once.
 */
type Listener = (message: string) => void
const listeners = new Set<Listener>()

export function protoToast(message: string) {
  listeners.forEach((l) => l(message))
}

type Item = { id: number; message: string }
let nextId = 1

export function ProtoToaster() {
  const [items, setItems] = useState<Item[]>([])

  useEffect(() => {
    const listener: Listener = (message) => {
      const id = nextId++
      setItems((prev) => [...prev, { id, message }])
      window.setTimeout(() => setItems((prev) => prev.filter((i) => i.id !== id)), 3500)
    }
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, [])

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--bottom-nav-offset,0px)+1rem)] z-[100] flex flex-col items-center gap-2 px-4">
      {items.map((item) => (
        <div
          key={item.id}
          role="status"
          className="pointer-events-auto flex max-w-sm items-start gap-2 rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-lg"
        >
          <RiCheckLine className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0 flex-1">{message(item)}</span>
          <button
            type="button"
            aria-label="Tutup"
            className="shrink-0 text-muted-foreground hover:text-foreground"
            onClick={() => setItems((prev) => prev.filter((i) => i.id !== item.id))}
          >
            <RiCloseLine className="size-4" />
          </button>
        </div>
      ))}
    </div>
  )
}

function message(item: Item) {
  return item.message
}
