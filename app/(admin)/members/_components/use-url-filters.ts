"use client"

import { useCallback, useState } from "react"
import { useSearchParams } from "next/navigation"

/**
 * Filter state of a list screen. Starts from the query string (so dashboard cards can deep-link into a
 * filter), keeps the filters in the URL as they change and re-reads them when the URL changes from outside.
 * `search` stays local only, so typing never fights the router. Changing any key except `page` goes back to page 1.
 */
export function useUrlFilters<T extends Record<string, string | number>>(defaults: T) {
  const params = useSearchParams()
  const paramString = params.toString()

  const parse = useCallback((): T => {
    const out: Record<string, string | number> = { ...defaults }
    for (const key of Object.keys(defaults)) {
      const raw = params.get(key)
      if (raw === null) continue
      out[key] = typeof defaults[key] === "number" ? Number(raw) || defaults[key] : raw
    }
    return out as T
  }, [defaults, params])

  const [values, setValues] = useState<T>(parse)
  const [seen, setSeen] = useState(paramString)
  if (seen !== paramString) {
    setSeen(paramString)
    // `search` is local only, so a URL change must not wipe it.
    setValues((prev) => ({ ...parse(), search: prev.search }))
  }

  const update = useCallback(
    (patch: Partial<T>) => {
      const next = { ...values, ...patch } as Record<string, string | number>
      if (!("page" in patch) && "page" in defaults) next.page = 1
      const query = new URLSearchParams()
      for (const key of Object.keys(defaults)) {
        if (key !== "search" && next[key] !== defaults[key]) query.set(key, String(next[key]))
      }
      const qs = query.toString()
      window.history.replaceState(null, "", qs ? `${window.location.pathname}?${qs}` : window.location.pathname)
      setValues(next as T)
    },
    [defaults, values],
  )

  return { values, update }
}
