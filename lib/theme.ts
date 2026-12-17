/**
 * Light/dark theme without a library. The choice is kept in localStorage (prototype behaviour)
 * and applied as the `dark` class on <html>; `themeInitScript` runs before paint to avoid a flash.
 */
export type Theme = "light" | "dark"

export const THEME_STORAGE_KEY = "sentra-theme"
const THEME_EVENT = "sentra-theme-change"

export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}if(t==="dark"){document.documentElement.classList.add("dark")}}catch(e){}})()`

export function getTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

export function setTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark")
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for this page view.
  }
  window.dispatchEvent(new Event(THEME_EVENT))
}

export function subscribeTheme(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback)
  return () => window.removeEventListener(THEME_EVENT, callback)
}
