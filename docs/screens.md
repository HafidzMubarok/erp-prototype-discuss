# Screens, routes and conventions

Every route of the prototype exists from P-1 on. Screens that are not built yet render the shared "Segera hadir"
placeholder (`components/layout/coming-soon.tsx`), so nothing 404s.

The route table and the sidebar menu live in **one place: `lib/nav.ts`** (`routes`, `navSections`). The breadcrumb,
page titles and placeholders read from it.

## Menu groups (candidate ERP modules)

The sidebar follows the source's current grouping. The owner sees these groups as candidate modules for a future ERP,
so screen tasks are split along them.

| Section | Group (module) | Screens | Task |
| --- | --- | --- | --- |
| 1 | Dashboard | Dashboard | P-1 |
| 2 | Marketing | Organik, Affiliate, Partner | P-5 |
| 2 | Sales | Sales, Trial (+ Arsip, Kalender, Tambah Member Trial) | P-5 |
| 2 | CRM | Member Baru, Member (+ Tambah, Edit, Detail, Kalender), Retensi (+ Member Aktif, Trial tabs) | P-2 |
| 2 | Keuangan | Billing (+ Daftar Invoice, Kalender, Monitoring Scan), Konversi Trial (+ Daftar, Estimasi, Tertunda, Arsip), Forecast, Strategi | P-3 |
| 3 | Operasional (flat) | Checklist Rutin, Tiket (+ Detail), Artikel (+ Tulis, Edit), Integrasi Toko | P-4 |
| 3 | Pengaturan | Kurir (+ Tambah, Edit), Paket, Akses API | P-4 |
| — | Outside the menu | Masuk (login), Onboarding, Laporan Masalah (+ Detail) | P-4 |

Section 2 has no dividers between its groups: Marketing → Sales → CRM → Keuangan is one workflow (prospect to paying
member to money). Only second-level entries appear in the sidebar; third-level pages (tabs, create/edit/detail) are
routes only, and the breadcrumb shows them as Group › Entry › Page (e.g. Sales › Trial › Arsip). The highlighted entry
is the longest menu URL that prefixes the current path, so Member does not light up on Trial or Retensi pages.

## How a screen task works

A screen task (P-2..P-5) **only replaces the placeholder `page.tsx` files of the routes it owns** and adds files next to
them (`_components/`) and its own mock module(s) in `lib/mock/`. It does not need to edit shared files (`lib/nav.ts`,
`components/layout/**`, `app/globals.css`, `app/(admin)/layout.tsx`). If a task believes a shared file must change, it
reports that to the lead instead of editing it.

A page looks like this (see `app/(admin)/dashboard/` for the reference screen):

```tsx
// app/(admin)/members/page.tsx
import { routeMetadata } from "@/lib/nav"
import { MemberList } from "./_components/member-list"

export const metadata = routeMetadata("/members")

export default function Page() {
  return <MemberList />
}
```

```tsx
// app/(admin)/members/_components/member-list.tsx
import { PageContainer, PageHeader } from "@/components/layout/page-header"

export function MemberList() {
  return (
    <PageContainer>
      <PageHeader title="Member" description="..." actions={/* buttons */ null} />
      {/* content */}
    </PageContainer>
  )
}
```

Shared building blocks:

| Component | Use |
| --- | --- |
| `PageContainer`, `PageHeader` (`components/layout/page-header.tsx`) | Page padding and the title row of every screen |
| `StatCard`, `StatGrid` (`components/layout/stat-card.tsx`) | Summary cards (counts or Rupiah) |
| `StatusBadge` (`components/layout/status-badge.tsx`) | The only place for green / yellow / red |
| `MonthCalendar`, `CalendarChip` (`components/calendar/month-calendar.tsx`) | The only calendar: events per day with a custom label (`renderEvent` gets the view), shadcn toolbar (prev / Hari ini / next), optional "Bulan / Minggu" switch (`viewSwitch`, `initialView`), day and event click, mouse drag to another day. Weeks start Monday, today is `MOCK_NOW`. Month cells show a per-day count below `sm` (`dayCount="always"`: at every width); the week row stacks into a day list below `sm`. Set `outsideDays="blank"` when a screen's data covers only the shown month; `titleAs` fits the page's heading order. `onViewChange` reports the switch: Organik uses it to move its day panel under the calendar in Minggu, so the week row gets the full width and titles wrap at word boundaries. Used by Billing › Kalender, Member › Kalender, Trial › Kalender (month only) and Organik (opens in Minggu) |
| `components/ui/*` | shadcn components; add more with `bunx shadcn@latest add <name>` |

Dynamic routes (`/tickets/[id]`, `/laporan-masalah/[id]`): `cacheComponents` is on. Add `generateStaticParams` with the
mock IDs so the pages prerender; the shell already reads the pathname inside `Suspense`, so unknown IDs do not break the
build.

## Incoming links (contract between tasks)

Shared files already link into screens owned by later tasks. The owning task must accept these URLs (filter keys and
mock IDs) so the links land on the right content without anyone editing the shared files.

| From | Link | Owner must provide |
| --- | --- | --- |
| Dashboard, Trial cards | `/members/trial?historyAction=resi-packing\|alat-scanner\|integrasi\|siap-konversi\|retensi\|kosong` | P-5: Trial list filter by last history action (`kosong` = no history yet) |
| Dashboard, Member Baru cards | `/members/new?training=untrained\|trained`, `?status=active\|inactive`, `?integration=integrated\|manual` | P-2: Member Baru filters |
| Dashboard, Total cards | `/sales`, `/members/trial`, `/members/new`, `/members` | P-5, P-2 |
| Dashboard, Integrasi Toko cards | `/members/shop-integrations?status=expired\|expiring\|sync-stalled` | P-4: Integrasi Toko status tabs |
| Dashboard, Keuangan cards | `/keuangan/billing/invoice-list`, `/keuangan/konversi-trial/list`, `/keuangan/konversi-trial/pending` | P-3 |
| Notification bell (`lib/mock/notifications.ts`) | `/tickets/TKT-1042`, `TKT-1038`, `TKT-1031`, `TKT-1027` | P-4: tickets with these numbers in its mock data |
| Notification bell | `/laporan-masalah/LM-0217` | P-4: a report with this ID (about delayed Marketplace B order sync) |
| User menu "Keluar" | `/login` | P-4 |

## Mock data pattern

- One typed module per domain in `lib/mock/` (`dashboard.ts`, `notifications.ts`, `admin.ts`, later `members.ts`,
  `billing.ts`, `tickets.ts`, ...). Export types next to the data.
- Invented data only, Indonesian labels, masked terms per `docs/naming.md`.
- Dates are ISO strings written against the fixed mock clock `MOCK_NOW` (`lib/mock/clock.ts`, 17 Des 2026 10.00 WIB),
  never `new Date()` at render time, so server and browser render the same text.
- Format with `lib/format.ts`: `formatNumber`, `formatRupiah`, `formatRupiahOrDash`, `formatPercent`, `formatDate`,
  `formatDateTime`, `formatRelativeTime`, `MONTHS_ID`.
- State that must survive a reload may use `localStorage`, marked in a comment as prototype behaviour. Otherwise
  edits live in component state.

## Layout rules

- Every screen works at 360 px and 1280 px, light and dark.
- Shell breakpoint **1024 px** (`SHELL_BREAKPOINT`, `hooks/use-shell-mobile.ts`). From 1024 px: the sidebar is fixed on
  the left and there is no bottom navigation. Below 1024 px: the sidebar is a sheet (opened by the header trigger or the
  bottom nav's Menu button) and the **bottom navigation** (`components/layout/bottom-nav.tsx`) is fixed to the bottom
  with the core modules: Dashboard, Sales (`/sales`), CRM (`/members`), Keuangan (`/keuangan/billing`) and Menu. Its
  active slot is the module of the current page (`activeNavModule` in `lib/nav.ts`, same longest-match rule as the
  sidebar; a group page without its own menu entry, e.g. `/keuangan`, lights its group); pages of other modules
  (Marketing, Operasional, Pengaturan) and pages outside the menu light up none.
- Screens leave room for the bottom navigation. The shell already pads the content area by `--bottom-nav-offset` (bar
  height plus the safe-area inset; `0px` from 1024 px). Anything a screen fixes to the bottom of the viewport (toasts,
  sticky action bars) is offset by the same variable, e.g. `bottom-[calc(var(--bottom-nav-offset,0px)+1rem)]`.
- `components/ui/sidebar.tsx` is hand-edited for this (shell hook, `md:` → `lg:`): re-adding it with the shadcn CLI
  undoes the 1024 px breakpoint, so reapply those edits after an update.
- Screens keep `useIsMobile` (`hooks/use-mobile.ts`, 768 px) and the `md:` breakpoint for their own layouts; only the
  shell uses 1024 px.
- Tables on mobile: scroll horizontally inside their card, or switch to a card list; the page itself never scrolls
  sideways.

## Route table

| Route | Title (UI) | Owner | In menu |
| --- | --- | --- | --- |
| `/` | redirects to `/dashboard` | P-1 | |
| `/dashboard` | Dashboard | P-1 | yes |
| `/marketing/organik` | Organik | P-5 | yes |
| `/marketing/affiliate` | Affiliate | P-5 | yes |
| `/marketing/partner` | Partner | P-5 | yes |
| `/sales` | Sales | P-5 | yes |
| `/members/trial` | Trial | P-5 | yes |
| `/members/trial/arsip` | Arsip | P-5 |  |
| `/members/trial/kalender` | Kalender | P-5 |  |
| `/members/trial/create` | Tambah Member Trial | P-5 |  |
| `/members/new` | Member Baru | P-2 | yes |
| `/members` | Member | P-2 | yes |
| `/members/detail` | Detail Member | P-2 |  |
| `/members/create` | Tambah Member | P-2 |  |
| `/members/edit` | Edit Member | P-2 |  |
| `/members/kalender` | Kalender | P-2 |  |
| `/members/retensi` | Retensi | P-2 | yes |
| `/members/retensi/active` | Member Aktif | P-2 |  |
| `/members/retensi/trial` | Trial | P-2 |  |
| `/keuangan` | Keuangan (no menu entry; group page) | P-3 |  |
| `/keuangan/billing` | Billing | P-3 | yes |
| `/keuangan/billing/invoice-list` | Daftar Invoice | P-3 |  |
| `/keuangan/billing/calendar` | Kalender | P-3 |  |
| `/keuangan/billing/scan-monitoring` | Monitoring Scan | P-3 |  |
| `/keuangan/konversi-trial` | Konversi Trial | P-3 | yes |
| `/keuangan/konversi-trial/list` | Daftar Konversi | P-3 |  |
| `/keuangan/konversi-trial/estimate` | Estimasi Konversi | P-3 |  |
| `/keuangan/konversi-trial/pending` | Tertunda | P-3 |  |
| `/keuangan/konversi-trial/archive` | Arsip | P-3 |  |
| `/keuangan/forecast` | Forecast | P-3 | yes |
| `/keuangan/strategi` | Strategi | P-3 | yes |
| `/checklist-rutin` | Checklist Rutin | P-4 | yes |
| `/tickets` | Tiket | P-4 | yes |
| `/tickets/[id]` | Detail Tiket | P-4 |  |
| `/articles` | Artikel | P-4 | yes |
| `/articles/create` | Tulis Artikel | P-4 |  |
| `/articles/edit` | Edit Artikel | P-4 |  |
| `/members/shop-integrations` | Integrasi Toko | P-4 | yes |
| `/couriers` | Kurir | P-4 | yes |
| `/couriers/create` | Tambah Kurir | P-4 |  |
| `/couriers/edit` | Edit Kurir | P-4 |  |
| `/plans` | Paket | P-4 | yes |
| `/settings/akses-api` | Akses API | P-4 | yes |
| `/login` | Masuk (outside the shell) | P-4 |  |
| `/onboarding` | Onboarding (hidden, as in the source) | P-4 |  |
| `/laporan-masalah` | Laporan Masalah (hidden, as in the source) | P-4 |  |
| `/laporan-masalah/[id]` | Detail Laporan (hidden, as in the source) | P-4 |  |
