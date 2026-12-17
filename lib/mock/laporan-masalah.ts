/** Laporan Masalah (issue reports) mock data. Invented people, shops and phone numbers. */
import type { MemberApp, TicketPriority } from "@/lib/mock/tickets"

export type ReportMember = {
  id: string
  /** Matched account name, or null when the phone or shop matched no single account. */
  accountName: string | null
  app: MemberApp | null
  /** Invented number, shown as written. */
  phone: string | null
  store: string | null
  contactName: string | null
  reportedBy: string[]
  /** Ticket number, e.g. "TKT-1042". */
  ticket: string | null
  lastReportedAt: string
}

export type IssueReport = {
  id: string
  title: string
  summary: string
  category: string
  priority: TicketPriority
  product: string | null
  feature: string | null
  /** Tickets named by the report, e.g. ["TKT-1044"]. */
  tickets: string[]
  sources: string[]
  memberCount: number | null
  reportCount: number
  createdByName: string
  createdAt: string
  updatedAt: string
  members: ReportMember[]
}

export const issueReports: IssueReport[] = [
  {
    id: "LM-0217",
    title: "Sinkronisasi pesanan Marketplace B tertunda",
    summary:
      "Beberapa member melaporkan pesanan baru dari Marketplace B tidak muncul di daftar scan selama lebih dari 2 jam.\n\nPola: hanya toko dengan integrasi Marketplace B yang terdampak; Marketplace A dan C normal. Antrean sinkronisasi terlihat menumpuk sejak pukul 07.30.\n\nSementara member disarankan memindai resi secara manual. Tim teknis sudah memantau antrean (lihat TKT-1044).",
    category: "Integrasi",
    priority: "HIGH",
    product: "Aplikasi Baru",
    feature: "Sinkronisasi Pesanan",
    tickets: ["TKT-1044"],
    sources: ["Chat member", "Tim CS"],
    memberCount: 5,
    reportCount: 7,
    createdByName: "Dewi Anggraini",
    createdAt: "2026-12-17T08:10:00+07:00",
    updatedAt: "2026-12-17T09:35:00+07:00",
    members: [
      {
        id: "lm-0217-1",
        accountName: "Toko Lestari Jaya",
        app: "currentApp",
        phone: "0812-0000-1101",
        store: "Lestari Jaya Official",
        contactName: "Ibu Lestari",
        reportedBy: ["Dewi Anggraini"],
        ticket: "TKT-1042",
        lastReportedAt: "2026-12-17T09:35:00+07:00",
      },
      {
        id: "lm-0217-2",
        accountName: "Warung Digital Nusantara",
        app: "currentApp",
        phone: "0812-0000-1104",
        store: "Warung Nusantara",
        contactName: "Pak Anwar",
        reportedBy: ["Dewi Anggraini", "Maya Salsabila"],
        ticket: null,
        lastReportedAt: "2026-12-17T09:10:00+07:00",
      },
      {
        id: "lm-0217-3",
        accountName: "Gudang Mitra Sejahtera",
        app: "currentApp",
        phone: "0812-0000-1106",
        store: "Mitra Sejahtera Store",
        contactName: "Rudi",
        reportedBy: ["Maya Salsabila"],
        ticket: null,
        lastReportedAt: "2026-12-17T08:50:00+07:00",
      },
      {
        id: "lm-0217-4",
        accountName: null,
        app: null,
        phone: "0813-0000-2209",
        store: "Kios Rempah Bu Ani",
        contactName: "Bu Ani",
        reportedBy: ["Dewi Anggraini"],
        ticket: null,
        lastReportedAt: "2026-12-17T08:20:00+07:00",
      },
      {
        id: "lm-0217-5",
        accountName: null,
        app: null,
        phone: null,
        store: null,
        contactName: "Hendra (toko perabot)",
        reportedBy: ["Maya Salsabila"],
        ticket: null,
        lastReportedAt: "2026-12-17T08:15:00+07:00",
      },
    ],
  },
  {
    id: "LM-0214",
    title: "Scanner tidak merespons setelah pembaruan aplikasi",
    summary:
      "Tiga member Aplikasi Baru melaporkan tombol scan tidak merespons setelah pembaruan terbaru. Perbaikan sudah dirilis; sedang menunggu konfirmasi member.",
    category: "Scan",
    priority: "MEDIUM",
    product: "Aplikasi Baru",
    feature: "Scan Resi",
    tickets: ["TKT-1038"],
    sources: ["Chat member"],
    memberCount: 3,
    reportCount: 4,
    createdByName: "Fajar Pratama",
    createdAt: "2026-12-15T13:30:00+07:00",
    updatedAt: "2026-12-17T08:30:00+07:00",
    members: [
      {
        id: "lm-0214-1",
        accountName: "Budi Santoso",
        app: "currentApp",
        phone: "0812-0000-1102",
        store: "Budi Elektronik",
        contactName: "Budi",
        reportedBy: ["Fajar Pratama"],
        ticket: "TKT-1038",
        lastReportedAt: "2026-12-17T08:30:00+07:00",
      },
      {
        id: "lm-0214-2",
        accountName: "Toko Bunga Kencana",
        app: "currentApp",
        phone: "0812-0000-1107",
        store: "Bunga Kencana",
        contactName: "Ibu Kencana",
        reportedBy: ["Fajar Pratama"],
        ticket: null,
        lastReportedAt: "2026-12-16T11:00:00+07:00",
      },
    ],
  },
  {
    id: "LM-0209",
    title: "Invoice bulanan tidak terkirim ke email member",
    summary: "Dua member Aplikasi Lama tidak menerima email invoice Desember. Kemungkinan alamat email tujuan tidak valid; sedang diverifikasi.",
    category: "Billing",
    priority: "MEDIUM",
    product: "Aplikasi Lama",
    feature: "Pengiriman Invoice",
    tickets: ["TKT-1040"],
    sources: ["Tim CS"],
    memberCount: 2,
    reportCount: 2,
    createdByName: "Maya Salsabila",
    createdAt: "2026-12-14T14:30:00+07:00",
    updatedAt: "2026-12-16T10:05:00+07:00",
    members: [
      {
        id: "lm-0209-1",
        accountName: "Siti Rahmawati",
        app: "legacyApp",
        phone: "0812-0000-1105",
        store: "Siti Fashion",
        contactName: "Siti",
        reportedBy: ["Maya Salsabila"],
        ticket: "TKT-1040",
        lastReportedAt: "2026-12-16T10:05:00+07:00",
      },
      {
        id: "lm-0209-2",
        accountName: null,
        app: null,
        phone: "0813-0000-2210",
        store: "Toko Kain Pelangi",
        contactName: "Pak Dedi",
        reportedBy: ["Maya Salsabila"],
        ticket: null,
        lastReportedAt: "2026-12-14T14:30:00+07:00",
      },
    ],
  },
  {
    id: "LM-0203",
    title: "Integrasi toko Marketplace C kedaluwarsa lebih cepat dari seharusnya",
    summary: "Satu member melaporkan izin integrasi Marketplace C kedaluwarsa dalam 10 hari, padahal biasanya 30 hari. Perlu dicek apakah ada perubahan kebijakan di sisi marketplace.",
    category: "Integrasi",
    priority: "LOW",
    product: "Aplikasi Baru",
    feature: "Integrasi Toko",
    tickets: [],
    sources: ["Chat member"],
    memberCount: 1,
    reportCount: 1,
    createdByName: "Dewi Anggraini",
    createdAt: "2026-12-11T10:20:00+07:00",
    updatedAt: "2026-12-11T10:20:00+07:00",
    members: [
      {
        id: "lm-0203-1",
        accountName: "Warung Digital Nusantara",
        app: "currentApp",
        phone: "0812-0000-1104",
        store: "Warung Nusantara",
        contactName: "Pak Anwar",
        reportedBy: ["Dewi Anggraini"],
        ticket: null,
        lastReportedAt: "2026-12-11T10:20:00+07:00",
      },
    ],
  },
  {
    id: "LM-0198",
    title: "Halaman Monitoring Scan lambat dibuka",
    summary: "Halaman Monitoring Scan membutuhkan lebih dari 10 detik untuk memuat data bulan berjalan pada akun dengan banyak toko.",
    category: "Kinerja",
    priority: "MEDIUM",
    product: "Aplikasi Baru",
    feature: "Monitoring Scan",
    tickets: [],
    sources: ["Tim CS", "Chat member"],
    memberCount: null,
    reportCount: 3,
    createdByName: "Fajar Pratama",
    createdAt: "2026-12-08T16:00:00+07:00",
    updatedAt: "2026-12-12T09:00:00+07:00",
    members: [],
  },
  {
    id: "LM-0190",
    title: "Hasil scan ganda tercatat dua kali pada resi retur",
    summary: "Resi retur yang dipindai dua kali dalam satu menit tercatat sebagai dua entri. Mohon ditinjau aturan deteksi scan ganda untuk retur.",
    category: "Scan",
    priority: "CRITICAL",
    product: "Aplikasi Lama",
    feature: "Scan Retur",
    tickets: [],
    sources: ["Chat member"],
    memberCount: 2,
    reportCount: 5,
    createdByName: "Maya Salsabila",
    createdAt: "2026-12-05T09:00:00+07:00",
    updatedAt: "2026-12-10T15:00:00+07:00",
    members: [
      {
        id: "lm-0190-1",
        accountName: "CV Sinar Abadi",
        app: "legacyApp",
        phone: "0812-0000-1103",
        store: "Sinar Abadi Retail",
        contactName: "Pak Hadi",
        reportedBy: ["Maya Salsabila"],
        ticket: null,
        lastReportedAt: "2026-12-10T15:00:00+07:00",
      },
      {
        id: "lm-0190-2",
        accountName: null,
        app: null,
        phone: "0813-0000-2211",
        store: "Toko Sepatu Garuda",
        contactName: "Ardi",
        reportedBy: ["Maya Salsabila"],
        ticket: null,
        lastReportedAt: "2026-12-09T13:00:00+07:00",
      },
    ],
  },
  {
    id: "LM-0185",
    title: "Notifikasi pengingat jatuh tempo tidak muncul",
    summary: "Member tidak melihat pengingat jatuh tempo paket di beranda aplikasi, padahal masa aktif tinggal 3 hari.",
    category: "Notifikasi",
    priority: "LOW",
    product: "Aplikasi Baru",
    feature: "Pengingat Paket",
    tickets: [],
    sources: ["Tim CS"],
    memberCount: 1,
    reportCount: 1,
    createdByName: "Dewi Anggraini",
    createdAt: "2026-12-02T11:00:00+07:00",
    updatedAt: "2026-12-02T11:00:00+07:00",
    members: [
      {
        id: "lm-0185-1",
        accountName: "Toko Bunga Kencana",
        app: "currentApp",
        phone: "0812-0000-1107",
        store: "Bunga Kencana",
        contactName: "Ibu Kencana",
        reportedBy: ["Dewi Anggraini"],
        ticket: null,
        lastReportedAt: "2026-12-02T11:00:00+07:00",
      },
    ],
  },
]

export function getIssueReport(id: string): IssueReport | undefined {
  return issueReports.find((r) => r.id === id)
}
