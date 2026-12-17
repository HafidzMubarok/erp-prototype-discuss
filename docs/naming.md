# Naming and masking standard

The prototype is a UI-only clone of an internal back-office ("the source"). The repository is public, so the source's
brand, company and internal vocabulary are **masked**. This file is binding for every screen task, for code, UI text,
mock data, commit messages and PR descriptions.

Docs, code, comments and commits are in English; **UI labels are Indonesian**.

## Rules

1. Never write the source's product brand or company name anywhere (code, UI, mock data, file names, commits, PRs).
   The app is called **Sentra Admin** (`APP_NAME` in `components/layout/brand.tsx`).
2. Never use real marketplace names. Use **Marketplace A, Marketplace B, Marketplace C, ...** in a fixed order per
   screen (A is the biggest channel).
3. Internal terms are replaced by the neutral Indonesian names in the table below. Generic business terms stay.
4. No internal infrastructure details: no internal URLs, hostnames, repository or CI names, chat/incident tools,
   connector protocols, API keys or tokens (not even fake-looking ones that resemble a real format).
5. People, emails, phone numbers, shops and companies in mock data are invented. Emails use the reserved
   `.example` domain (e.g. `rina.kartika@sentra-admin.example`). Never copy a row from the source's data.
6. When you mask a new term, add it to the table in the same PR.

## Masked terms

| Source term (do not use) | Use instead (UI) | Code / route name |
| --- | --- | --- |
| Product brand, company name | Sentra Admin | `APP_NAME`, `sentra-*` |
| Real marketplace names (5 channels) | Marketplace A / B / C / D / E | `marketplaceA`, ... |
| Rescue (members at risk, menu and history action) | Retensi | `/members/retensi`, `retensi` |
| Closing (trial-to-paid conversion, finance menu) | Konversi Trial | `/keuangan/konversi-trial`, `konversi` |
| Closing list / estimate | Daftar Konversi / Estimasi Konversi | `.../list`, `.../estimate` |
| Target Closing | Target Konversi | `konversiTarget` |
| Siap Closing (trial history action) | Siap Konversi | `siap-konversi` |
| Closing (sales funnel stage) | Deal | `deal` |
| Education Value (sales stage) | Edukasi | `edukasi` |
| Issue Alerts / Alert Issue | Laporan Masalah | `/laporan-masalah` |
| API Clients and connector settings | Akses API | `/settings/akses-api` |
| Web V2 / Web V3 (app versions) | Aplikasi Lama / Aplikasi Baru | `legacyApp` / `currentApp` |
| Ga Perpanjang | Tidak Perpanjang | `tidakPerpanjang` |
| Support Ticket | Tiket | `/tickets` |
| Courier / Plans / Settings (menu) | Kurir / Paket / Pengaturan | `/couriers`, `/plans`, `/settings` |
| New Member (menu) | Member Baru | `/members/new` |
| Scan Monitoring | Monitoring Scan | `/keuangan/billing/scan-monitoring` |
| Integrasi Shop | Integrasi Toko | `/members/shop-integrations` |
| Shop integration statuses (expired, expiring, sync stalled) | Expired / Akan expired / Sinkron macet | `expired`, `expiring`, `sync-stalled` |
| Connector authorization page (outside the admin) | not cloned | — |

## Invoice and receipt numbers

Numbers keep the source's shape (`<prefix>-mmYY-ssss`) but the prefix of a trial-conversion invoice is neutral:

| Document | Source prefix (do not use) | Use instead |
| --- | --- | --- |
| Renewal invoice (Billing) | `INV-` | `INV-` (unchanged, e.g. `INV-1226-0042`) |
| Renewal receipt | `PAY-` | `PAY-` (unchanged) |
| Trial-conversion invoice (Konversi Trial) | `CLS-` | `KNV-` (e.g. `KNV-1226-0007`) |
| Trial-conversion receipt | `CPAY-` | `KPAY-` |

Bank-transfer details on printed invoices are fake (`Bank Contoh`, account `0000-000-0000`); the product has no
payment gateway, only bank transfer.

## Generic terms that stay

Member, Trial, Billing, Invoice, Paket Basic / Standar / Pro / Premium / Enterprise, Kurir, Artikel, Tiket, Onboarding,
Sales, Lead, Marketing, Organik, Affiliate, Partner, CRM, Forecast, Strategi, Checklist Rutin, scan, resi, Lunas, Overdue, Expired, Aktif / Tidak aktif, Training, Integrasi.

## Theme vocabulary

- Base is monochrome: `primary` is near-black in light mode and near-white in dark mode; the sidebar is black in both.
- **One accent**, amber, is the `highlight` token (`bg-highlight`, `text-highlight-foreground`). Use it for the active
  menu icon, unread markers, at most one highlighted card per section, and the first chart series (`chart-1`).
  shadcn's own `accent` token stays grey: it is the hover surface of menus.
- Green / yellow / red (`success`, `warning`, `destructive`) appear **only** in status badges
  (`components/layout/status-badge.tsx`).
- Never hard-code colours in components; use the tokens from `app/globals.css`.
