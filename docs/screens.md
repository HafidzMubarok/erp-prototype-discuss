# Screens, routes and conventions

Every route of the prototype exists from P-1 on. Screens that are not built yet render the shared "Segera hadir"
placeholder (`components/layout/coming-soon.tsx`), so nothing 404s.

The route table and the sidebar menu live in **one place: `lib/nav.ts`** (`routes`, `navSections`). The breadcrumb,
page titles and placeholders read from it.

## How a screen task works

A screen task (P-2..P-4) **only replaces the placeholder `page.tsx` files of the routes it owns** and adds files next to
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
| `components/ui/*` | shadcn components; add more with `bunx shadcn@latest add <name>` |

Dynamic routes (`/tickets/[id]`, `/laporan-masalah/[id]`): `cacheComponents` is on. Add `generateStaticParams` with the
mock IDs so the pages prerender; the shell already reads the pathname inside `Suspense`, so unknown IDs do not break the
build.

## Incoming links (contract between tasks)

Shared files already link into screens owned by later tasks. The owning task must accept these URLs (filter keys and
mock IDs) so the links land on the right content without anyone editing the shared files.

| From | Link | Owner must provide |
| --- | --- | --- |
| Dashboard, Trial cards | `/members/trial?historyAction=resi-packing\|alat-scanner\|integrasi\|siap-konversi\|retensi\|kosong` | P-2: Trial list filter by last history action (`kosong` = no history yet) |
| Dashboard, Member Baru cards | `/members/new?training=untrained\|trained`, `?status=active\|inactive`, `?integration=integrated\|manual` | P-2: Member Baru filters |
| Dashboard, Total cards | `/sales`, `/members/trial`, `/members/new`, `/members` | P-2, P-4 |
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

- Every screen works at 360 px and 1280 px, light and dark. Below 768 px the sidebar is a sheet.
- Tables on mobile: scroll horizontally inside their card, or switch to a card list; the page itself never scrolls
  sideways.

## Route table

| Route | Title (UI) | Owner | In menu |
| --- | --- | --- | --- |
| `/` | redirects to `/dashboard` | P-1 | |
| `/dashboard` | Dashboard | P-1 | yes |
| `/members` | Member | P-2 | yes |
| `/members/detail` | Detail Member | P-2 | |
| `/members/create` | Tambah Member | P-2 | |
| `/members/edit` | Edit Member | P-2 | |
| `/members/new` | Member Baru | P-2 | yes |
| `/members/trial` | Trial | P-2 | yes |
| `/members/retensi` | Retensi | P-2 | yes |
| `/members/retensi/active` | Member Aktif (tab of Retensi) | P-2 | |
| `/members/retensi/trial` | Trial (tab of Retensi) | P-2 | |
| `/keuangan` | Keuangan | P-3 | group |
| `/keuangan/billing` | Billing | P-3 | yes |
| `/keuangan/billing/invoice-list` | Daftar Invoice | P-3 | |
| `/keuangan/billing/calendar` | Kalender | P-3 | |
| `/keuangan/billing/scan-monitoring` | Monitoring Scan | P-3 | |
| `/keuangan/konversi-trial` | Konversi Trial | P-3 | yes |
| `/keuangan/konversi-trial/list` | Daftar Konversi | P-3 | |
| `/keuangan/konversi-trial/estimate` | Estimasi Konversi | P-3 | |
| `/keuangan/konversi-trial/pending` | Tertunda | P-3 | |
| `/keuangan/konversi-trial/archive` | Arsip | P-3 | |
| `/sales` | Sales | P-4 | yes |
| `/onboarding` | Onboarding | P-4 | yes |
| `/checklist-rutin` | Checklist Rutin | P-4 | yes |
| `/tickets` | Tiket | P-4 | yes |
| `/tickets/[id]` | Detail Tiket | P-4 | |
| `/laporan-masalah` | Laporan Masalah | P-4 | yes |
| `/laporan-masalah/[id]` | Detail Laporan | P-4 | |
| `/articles` | Artikel | P-4 | yes |
| `/articles/create` | Tulis Artikel | P-4 | |
| `/articles/edit` | Edit Artikel | P-4 | |
| `/settings` | Pengaturan (menu group, no page) | P-4 | group |
| `/couriers` | Kurir | P-4 | yes |
| `/couriers/create` | Tambah Kurir | P-4 | |
| `/couriers/edit` | Edit Kurir | P-4 | |
| `/plans` | Paket | P-4 | yes |
| `/settings/akses-api` | Akses API | P-4 | yes |
| `/login` | Masuk (outside the shell) | P-4 | |
