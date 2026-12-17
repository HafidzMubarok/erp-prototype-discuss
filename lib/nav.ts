/**
 * Single source of truth for the admin shell: every route of the prototype (with its title and
 * the task that owns its screen) and the sidebar menu built from those routes.
 *
 * Screen tasks (P-2..P-5) only replace the placeholder `page.tsx` of the routes they own; they do
 * not need to edit this file. `docs/screens.md` lists the same table for humans.
 */
import {
  RiAlarmWarningLine,
  RiBox3Line,
  RiContactsBook2Line,
  RiDashboardLine,
  RiFileList3Line,
  RiFilter3Line,
  RiGroupLine,
  RiKey2Line,
  RiLifebuoyLine,
  RiLightbulbLine,
  RiLineChartLine,
  RiLinksLine,
  RiLinkUnlinkM,
  RiListCheck2,
  RiMegaphoneLine,
  RiNewspaperLine,
  RiReceiptLine,
  RiSettings3Line,
  RiShakeHandsLine,
  RiShareLine,
  RiStockLine,
  RiTimeLine,
  RiTruckLine,
  RiUserAddLine,
  RiWallet3Line,
  type RemixiconComponentType,
} from "@remixicon/react"

/** Task that builds the screen behind a route. */
export type ScreenOwner = "P-1" | "P-2" | "P-3" | "P-4" | "P-5"

export type AppRoute = {
  /** URL pattern; dynamic segments use the Next.js form, e.g. `/tickets/[id]`. */
  path: string
  /** Indonesian label, used by the breadcrumb, page title and placeholder. */
  title: string
  owner: ScreenOwner
  /** True for routes outside the admin shell (no sidebar), e.g. the login page. */
  standalone?: boolean
}

export const routes = [
  // P-1: shell and dashboard
  { path: "/dashboard", title: "Dashboard", owner: "P-1" },

  // P-5: Marketing & Sales
  { path: "/marketing/organik", title: "Organik", owner: "P-5" },
  { path: "/marketing/affiliate", title: "Affiliate", owner: "P-5" },
  { path: "/marketing/partner", title: "Partner", owner: "P-5" },
  { path: "/sales", title: "Sales", owner: "P-5" },
  { path: "/members/trial", title: "Trial", owner: "P-5" },
  { path: "/members/trial/arsip", title: "Arsip", owner: "P-5" },
  { path: "/members/trial/kalender", title: "Kalender", owner: "P-5" },
  { path: "/members/trial/create", title: "Tambah Member Trial", owner: "P-5" },

  // P-2: CRM
  { path: "/members/new", title: "Member Baru", owner: "P-2" },
  { path: "/members", title: "Member", owner: "P-2" },
  { path: "/members/detail", title: "Detail Member", owner: "P-2" },
  { path: "/members/create", title: "Tambah Member", owner: "P-2" },
  { path: "/members/edit", title: "Edit Member", owner: "P-2" },
  { path: "/members/kalender", title: "Kalender", owner: "P-2" },
  { path: "/members/retensi", title: "Retensi", owner: "P-2" },
  { path: "/members/retensi/active", title: "Member Aktif", owner: "P-2" },
  { path: "/members/retensi/trial", title: "Trial", owner: "P-2" },

  // P-3: Keuangan
  { path: "/keuangan", title: "Keuangan", owner: "P-3" },
  { path: "/keuangan/billing", title: "Billing", owner: "P-3" },
  { path: "/keuangan/billing/invoice-list", title: "Daftar Invoice", owner: "P-3" },
  { path: "/keuangan/billing/calendar", title: "Kalender", owner: "P-3" },
  { path: "/keuangan/billing/scan-monitoring", title: "Monitoring Scan", owner: "P-3" },
  { path: "/keuangan/konversi-trial", title: "Konversi Trial", owner: "P-3" },
  { path: "/keuangan/konversi-trial/list", title: "Daftar Konversi", owner: "P-3" },
  { path: "/keuangan/konversi-trial/estimate", title: "Estimasi Konversi", owner: "P-3" },
  { path: "/keuangan/konversi-trial/pending", title: "Tertunda", owner: "P-3" },
  { path: "/keuangan/konversi-trial/archive", title: "Arsip", owner: "P-3" },
  { path: "/keuangan/forecast", title: "Forecast", owner: "P-3" },
  { path: "/keuangan/strategi", title: "Strategi", owner: "P-3" },

  // P-4: Operasional & Pengaturan
  { path: "/checklist-rutin", title: "Checklist Rutin", owner: "P-4" },
  { path: "/tickets", title: "Tiket", owner: "P-4" },
  { path: "/tickets/[id]", title: "Detail Tiket", owner: "P-4" },
  { path: "/articles", title: "Artikel", owner: "P-4" },
  { path: "/articles/create", title: "Tulis Artikel", owner: "P-4" },
  { path: "/articles/edit", title: "Edit Artikel", owner: "P-4" },
  { path: "/members/shop-integrations", title: "Integrasi Toko", owner: "P-4" },
  { path: "/couriers", title: "Kurir", owner: "P-4" },
  { path: "/couriers/create", title: "Tambah Kurir", owner: "P-4" },
  { path: "/couriers/edit", title: "Edit Kurir", owner: "P-4" },
  { path: "/plans", title: "Paket", owner: "P-4" },
  { path: "/settings/akses-api", title: "Akses API", owner: "P-4" },
  { path: "/login", title: "Masuk", owner: "P-4", standalone: true },
  // Hidden from the menu, as in the source; reachable by URL (and from notifications).
  { path: "/onboarding", title: "Onboarding", owner: "P-4" },
  { path: "/laporan-masalah", title: "Laporan Masalah", owner: "P-4" },
  { path: "/laporan-masalah/[id]", title: "Detail Laporan", owner: "P-4" },
] as const satisfies readonly AppRoute[]

export type RoutePath = (typeof routes)[number]["path"]

export type NavItem = {
  title: string
  /** Absent for groups that only open their children (Marketing, Sales, CRM, Keuangan, Pengaturan). */
  href?: RoutePath
  icon?: RemixiconComponentType
  /** Second-level entries shown under a collapsible group. */
  children?: NavItem[]
}

/**
 * Sidebar sections, separated by a divider. A divider marks a change of workflow: Marketing,
 * Sales, CRM and Keuangan are one workflow (prospect → paying member → money), so they share a
 * section. The groups are the candidate ERP modules (see docs/screens.md). Order is deliberate;
 * do not sort. Third-level pages (tabs, create/edit/detail) are not menu entries: they live only
 * in `routes`, which gives them their breadcrumb.
 */
export const navSections: NavItem[][] = [
  [{ title: "Dashboard", href: "/dashboard", icon: RiDashboardLine }],
  [
    {
      title: "Marketing",
      icon: RiMegaphoneLine,
      children: [
        { title: "Organik", href: "/marketing/organik", icon: RiShareLine },
        { title: "Affiliate", href: "/marketing/affiliate", icon: RiLinksLine },
        { title: "Partner", href: "/marketing/partner", icon: RiShakeHandsLine },
      ],
    },
    {
      title: "Sales",
      icon: RiFilter3Line,
      children: [
        { title: "Sales", href: "/sales", icon: RiLineChartLine },
        { title: "Trial", href: "/members/trial", icon: RiTimeLine },
      ],
    },
    {
      title: "CRM",
      icon: RiContactsBook2Line,
      children: [
        { title: "Member Baru", href: "/members/new", icon: RiUserAddLine },
        { title: "Member", href: "/members", icon: RiGroupLine },
        { title: "Retensi", href: "/members/retensi", icon: RiAlarmWarningLine },
      ],
    },
    {
      title: "Keuangan",
      icon: RiWallet3Line,
      children: [
        { title: "Billing", href: "/keuangan/billing", icon: RiReceiptLine },
        { title: "Konversi Trial", href: "/keuangan/konversi-trial", icon: RiFileList3Line },
        { title: "Forecast", href: "/keuangan/forecast", icon: RiStockLine },
        { title: "Strategi", href: "/keuangan/strategi", icon: RiLightbulbLine },
      ],
    },
  ],
  [
    { title: "Checklist Rutin", href: "/checklist-rutin", icon: RiListCheck2 },
    { title: "Tiket", href: "/tickets", icon: RiLifebuoyLine },
    { title: "Artikel", href: "/articles", icon: RiNewspaperLine },
    { title: "Integrasi Toko", href: "/members/shop-integrations", icon: RiLinkUnlinkM },
    {
      title: "Pengaturan",
      icon: RiSettings3Line,
      children: [
        { title: "Kurir", href: "/couriers", icon: RiTruckLine },
        { title: "Paket", href: "/plans", icon: RiBox3Line },
        { title: "Akses API", href: "/settings/akses-api", icon: RiKey2Line },
      ],
    },
  ],
]

const segmentsOf = (path: string) => path.split("/").filter(Boolean)

/** True when `pathname` matches a route pattern exactly (dynamic segments match anything). */
export function matchesRoute(pattern: string, pathname: string): boolean {
  const a = segmentsOf(pattern)
  const b = segmentsOf(pathname)
  return a.length === b.length && a.every((seg, i) => (seg.startsWith("[") ? true : seg === b[i]))
}

/** The route registered for an exact pathname, if any. */
export function findRoute(pathname: string): AppRoute | undefined {
  // Static routes win over dynamic ones (e.g. a future /tickets/new over /tickets/[id]).
  const matches = (routes as readonly AppRoute[]).filter((r) => matchesRoute(r.path, pathname))
  return matches.find((r) => !r.path.includes("[")) ?? matches[0]
}

/** The route for a pattern, e.g. `getRoute("/tickets/[id]")`. Throws on a typo at build time. */
export function getRoute(path: RoutePath): AppRoute {
  const route = (routes as readonly AppRoute[]).find((r) => r.path === path)
  if (!route) throw new Error(`Unknown route: ${path}`)
  return route
}

/** `metadata` for a route's page, e.g. `export const metadata = routeMetadata("/members")`. */
export function routeMetadata(path: RoutePath): { title: string } {
  return { title: getRoute(path).title }
}

/** Hrefs of every menu entry, top level and children. */
export const navHrefs: string[] = navSections
  .flat()
  .flatMap((item) => [item.href, ...(item.children ?? []).map((c) => c.href)])
  .filter((href): href is RoutePath => Boolean(href))

const isPrefix = (href: string, pathname: string) => pathname === href || pathname.startsWith(href + "/")

/**
 * The menu entry to highlight for a pathname: the longest menu href that is a prefix of it, so
 * `/members/detail` lights up Member while `/members/trial` lights up Trial.
 */
export function activeNavHref(pathname: string): string | undefined {
  return navHrefs.filter((href) => isPrefix(href, pathname)).sort((a, b) => b.length - a.length)[0]
}

export type Crumb = { title: string; href?: string }

/** The menu entry for a href, with the group it sits in (if any). */
function findNavItem(href: string): { item: NavItem; group?: NavItem } | undefined {
  for (const item of navSections.flat()) {
    if (item.href === href) return { item }
    const child = item.children?.find((c) => c.href === href)
    if (child) return { item: child, group: item }
  }
  return undefined
}

/**
 * Breadcrumb trail for a pathname, following the menu: group (text) › menu entry › registered
 * sub-pages, e.g. `/members/trial/arsip` → Sales › Trial › Arsip and `/keuangan/billing/calendar`
 * → Keuangan › Billing › Kalender. Pages outside the menu fall back to their registered prefixes.
 */
export function breadcrumbFor(pathname: string): Crumb[] {
  const segments = segmentsOf(pathname)
  const navHref = activeNavHref(pathname)
  const found = navHref ? findNavItem(navHref) : undefined
  const crumbs: Crumb[] = []
  let start = 1
  if (found) {
    if (found.group) crumbs.push({ title: found.group.title })
    crumbs.push({ title: found.item.title, href: navHref })
    start = segmentsOf(navHref!).length + 1
  }
  for (let i = start; i <= segments.length; i++) {
    const prefix = "/" + segments.slice(0, i).join("/")
    const route = findRoute(prefix)
    if (route) crumbs.push({ title: route.title, href: prefix })
  }
  return crumbs
}

/** Top-level menu items: plain entries (Dashboard, Tiket, ...) and groups (Sales, CRM, ...). */
const topLevelItems = navSections.flat()

/**
 * The top-level menu item (module) a pathname belongs to, e.g. `/members/trial/arsip` → Sales,
 * `/members/detail` → CRM, `/keuangan/billing/calendar` → Keuangan. Uses the same longest-match
 * rule as the sidebar highlight. A group page without its own menu entry (e.g. `/keuangan`) falls
 * back to the group whose entries live under it. Pages outside the menu return undefined.
 */
export function activeNavModule(pathname: string): NavItem | undefined {
  const href = activeNavHref(pathname)
  if (href) {
    return topLevelItems.find((item) => item.href === href || item.children?.some((c) => c.href === href))
  }
  return topLevelItems.find((item) => item.children?.some((c) => c.href && isPrefix(pathname, c.href)))
}

/** Top-level menu item by title, e.g. `navModule("CRM")`. Throws on a typo at build time. */
export function navModule(title: string): NavItem {
  const item = topLevelItems.find((i) => i.title === title)
  if (!item) throw new Error(`Unknown menu module: ${title}`)
  return item
}
