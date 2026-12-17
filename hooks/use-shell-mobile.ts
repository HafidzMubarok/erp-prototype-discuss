import * as React from "react"

/**
 * Width below which the admin shell switches to its phone/tablet layout: the sidebar becomes a
 * sheet and the bottom navigation shows. Keep in step with the `lg:` classes of the shell
 * (`components/ui/sidebar.tsx`, `components/layout/bottom-nav.tsx`, `app/(admin)/layout.tsx`).
 *
 * Screens keep using `useIsMobile` (`hooks/use-mobile.ts`, 768 px) for their own layouts.
 */
export const SHELL_BREAKPOINT = 1024
const QUERY = `(max-width: ${SHELL_BREAKPOINT - 1}px)`

function subscribe(callback: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener("change", callback)
  return () => mql.removeEventListener("change", callback)
}

/** True below the shell breakpoint (sidebar as sheet, bottom navigation visible). */
export function useIsShellMobile() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
