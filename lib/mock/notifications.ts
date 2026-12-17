/** Notification bell items (mock). Ticket numbers point at routes owned by P-4. */
export type AppNotification = {
  id: string
  message: string
  createdAt: string
  isRead: boolean
  /** Where a click goes, if anywhere. */
  href?: string
}

export const notifications: AppNotification[] = [
  {
    id: "ntf-001",
    message: "Tiket TKT-1042 dari Toko Lestari Jaya ditugaskan kepada Anda.",
    createdAt: "2026-12-17T09:52:00+07:00",
    isRead: false,
    href: "/tickets/TKT-1042",
  },
  {
    id: "ntf-002",
    message: "Budi Santoso membalas tiket TKT-1038: \"Resi sudah bisa discan lagi.\"",
    createdAt: "2026-12-17T08:15:00+07:00",
    isRead: false,
    href: "/tickets/TKT-1038",
  },
  {
    id: "ntf-003",
    message: "Status tiket TKT-1031 diubah menjadi Selesai.",
    createdAt: "2026-12-16T16:40:00+07:00",
    isRead: false,
    href: "/tickets/TKT-1031",
  },
  {
    id: "ntf-004",
    message: "Laporan masalah baru: sinkronisasi pesanan Marketplace B tertunda.",
    createdAt: "2026-12-16T11:05:00+07:00",
    isRead: true,
    href: "/laporan-masalah/LM-0217",
  },
  {
    id: "ntf-005",
    message: "Tiket TKT-1027 dari CV Sinar Abadi ditutup otomatis setelah 3 hari tanpa balasan.",
    createdAt: "2026-12-14T10:00:00+07:00",
    isRead: true,
    href: "/tickets/TKT-1027",
  },
]
