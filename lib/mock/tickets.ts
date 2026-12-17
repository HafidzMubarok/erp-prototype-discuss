/** Tiket (support tickets) mock data. Invented people, shops and companies. */
import { currentAdmin } from "@/lib/mock/admin"

export const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "PENDING", "RESOLVED", "CLOSED"] as const
export type TicketStatus = (typeof TICKET_STATUSES)[number]

export const TICKET_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const
export type TicketPriority = (typeof TICKET_PRIORITIES)[number]

export const TICKET_CATEGORIES = [
  "BUG",
  "COMPLAINT",
  "INQUIRY",
  "FEATURE_REQUEST",
  "IMPROVEMENT",
  "TECH_DEBT",
  "INFRASTRUCTURE",
  "INTERNAL_PROCESS",
  "PLANNING",
  "OTHER",
] as const
export type TicketCategory = (typeof TICKET_CATEGORIES)[number]

export const statusLabel: Record<TicketStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  PENDING: "Pending",
  RESOLVED: "Selesai",
  CLOSED: "Ditutup",
}

export const priorityLabel: Record<TicketPriority, string> = {
  LOW: "Rendah",
  MEDIUM: "Sedang",
  HIGH: "Tinggi",
  CRITICAL: "Kritis",
}

export const categoryLabel: Record<TicketCategory, string> = {
  BUG: "Bug",
  COMPLAINT: "Keluhan",
  INQUIRY: "Pertanyaan",
  FEATURE_REQUEST: "Permintaan Fitur",
  IMPROVEMENT: "Peningkatan",
  TECH_DEBT: "Utang Teknis",
  INFRASTRUCTURE: "Infrastruktur",
  INTERNAL_PROCESS: "Proses Internal",
  PLANNING: "Perencanaan",
  OTHER: "Lainnya",
}

/** Which app version a linked member uses: Aplikasi Baru / Aplikasi Lama. */
export type MemberApp = "currentApp" | "legacyApp"
export const memberAppLabel: Record<MemberApp, string> = { currentApp: "Baru", legacyApp: "Lama" }

export type TicketAdmin = { id: string; name: string; email: string }

/** The first admin is the signed-in one (see lib/mock/admin.ts). */
export const ticketAdmins: TicketAdmin[] = [
  { id: "adm-1", name: currentAdmin.name, email: currentAdmin.email },
  { id: "adm-2", name: "Dewi Anggraini", email: "dewi.anggraini@sentra-admin.example" },
  { id: "adm-3", name: "Fajar Pratama", email: "fajar.pratama@sentra-admin.example" },
  { id: "adm-4", name: "Maya Salsabila", email: "maya.salsabila@sentra-admin.example" },
]
export const CURRENT_ADMIN_ID = "adm-1"

export type TicketMember = { id: string; name: string; email: string; app: MemberApp }

/** Members that can be linked to a ticket. */
export const ticketMemberDirectory: TicketMember[] = [
  { id: "mem-101", name: "Toko Lestari Jaya", email: "lestari.jaya@sentra-admin.example", app: "currentApp" },
  { id: "mem-102", name: "Budi Santoso", email: "budi.santoso@sentra-admin.example", app: "currentApp" },
  { id: "mem-103", name: "CV Sinar Abadi", email: "sinar.abadi@sentra-admin.example", app: "legacyApp" },
  { id: "mem-104", name: "Warung Digital Nusantara", email: "warung.nusantara@sentra-admin.example", app: "currentApp" },
  { id: "mem-105", name: "Siti Rahmawati", email: "siti.rahmawati@sentra-admin.example", app: "legacyApp" },
  { id: "mem-106", name: "Gudang Mitra Sejahtera", email: "mitra.sejahtera@sentra-admin.example", app: "currentApp" },
  { id: "mem-107", name: "Toko Bunga Kencana", email: "bunga.kencana@sentra-admin.example", app: "currentApp" },
]

export type TicketComment = {
  id: string
  content: string
  authorName: string
  /** Admin id when written by an admin; null when the member replied. */
  authorAdminId: string | null
  isEdited: boolean
  createdAt: string
}

export type Ticket = {
  id: string
  ticketNumber: number
  title: string
  description: string
  priority: TicketPriority
  status: TicketStatus
  category: TicketCategory
  tags: string[]
  /** `YYYY-MM-DD` */
  incidentAt: string | null
  /** `YYYY-MM-DD` */
  dueDate: string | null
  assigneeIds: string[]
  memberIds: string[]
  reporterId: string
  comments: TicketComment[]
  createdAt: string
  updatedAt: string
  resolvedAt: string | null
}

export const tickets: Ticket[] = [
  {
    id: "TKT-1042",
    ticketNumber: 1042,
    title: "Resi Marketplace A tidak terbaca oleh scanner di Toko Lestari Jaya",
    description:
      "Member melaporkan scanner tidak merespons saat memindai resi Marketplace A sejak pagi ini.\n\nLangkah yang sudah dicoba member: ganti kabel, buka ulang aplikasi, dan login ulang. Gejala sama di dua perangkat.\n\nMohon dicek log scan toko dan versi aplikasi yang dipakai.",
    priority: "HIGH",
    status: "OPEN",
    category: "BUG",
    tags: ["scanner", "marketplace-a"],
    incidentAt: "2026-12-17",
    dueDate: "2026-12-19",
    assigneeIds: ["adm-1"],
    memberIds: ["mem-101"],
    reporterId: "adm-2",
    comments: [
      {
        id: "c-1042-1",
        content: "Sudah saya cek, log scan toko kosong sejak 06.30. Saya ambil tiket ini.",
        authorName: "Rina Kartika",
        authorAdminId: "adm-1",
        isEdited: false,
        createdAt: "2026-12-17T09:20:00+07:00",
      },
    ],
    createdAt: "2026-12-17T08:45:00+07:00",
    updatedAt: "2026-12-17T09:20:00+07:00",
    resolvedAt: null,
  },
  {
    id: "TKT-1038",
    ticketNumber: 1038,
    title: "Resi tidak bisa discan setelah update aplikasi",
    description:
      "Budi Santoso tidak bisa memindai resi sejak memperbarui aplikasi kemarin. Tombol scan tidak merespons.\n\nTim sudah merilis perbaikan kecil pada pembacaan kamera; menunggu konfirmasi dari member.",
    priority: "MEDIUM",
    status: "PENDING",
    category: "COMPLAINT",
    tags: ["scan", "aplikasi"],
    incidentAt: "2026-12-15",
    dueDate: null,
    assigneeIds: ["adm-3"],
    memberIds: ["mem-102"],
    reporterId: "adm-3",
    comments: [
      {
        id: "c-1038-1",
        content: "Kami sudah memperbaiki masalahnya. Mohon coba perbarui aplikasi lalu scan ulang ya, Pak.",
        authorName: "Fajar Pratama",
        authorAdminId: "adm-3",
        isEdited: false,
        createdAt: "2026-12-16T15:10:00+07:00",
      },
      {
        id: "c-1038-2",
        content: "Resi sudah bisa discan lagi.",
        authorName: "Budi Santoso",
        authorAdminId: null,
        isEdited: false,
        createdAt: "2026-12-17T08:30:00+07:00",
      },
    ],
    createdAt: "2026-12-15T13:00:00+07:00",
    updatedAt: "2026-12-17T08:30:00+07:00",
    resolvedAt: null,
  },
  {
    id: "TKT-1031",
    ticketNumber: 1031,
    title: "Integrasi toko Marketplace B gagal tersambung ulang",
    description:
      "Token integrasi toko Marketplace B kedaluwarsa dan penyambungan ulang dari halaman Integrasi Toko selalu gagal.\n\nPenyebab: izin toko belum disetujui pemilik. Setelah pemilik menyetujui, integrasi tersambung kembali.",
    priority: "HIGH",
    status: "RESOLVED",
    category: "BUG",
    tags: ["integrasi", "marketplace-b"],
    incidentAt: "2026-12-10",
    dueDate: "2026-12-12",
    assigneeIds: ["adm-1", "adm-4"],
    memberIds: ["mem-104"],
    reporterId: "adm-4",
    comments: [
      {
        id: "c-1031-1",
        content: "Pemilik toko sudah menyetujui izin. Integrasi tersambung dan sinkron berjalan normal.",
        authorName: "Maya Salsabila",
        authorAdminId: "adm-4",
        isEdited: true,
        createdAt: "2026-12-12T11:00:00+07:00",
      },
    ],
    createdAt: "2026-12-10T10:15:00+07:00",
    updatedAt: "2026-12-13T09:00:00+07:00",
    resolvedAt: "2026-12-13T09:00:00+07:00",
  },
  {
    id: "TKT-1027",
    ticketNumber: 1027,
    title: "Pertanyaan perpanjangan paket CV Sinar Abadi",
    description:
      "CV Sinar Abadi menanyakan skema perpanjangan paket Pro dan kemungkinan menambah jumlah toko terintegrasi.\n\nTim sudah mengirim penjelasan dan menunggu balasan member.",
    priority: "LOW",
    status: "CLOSED",
    category: "INQUIRY",
    tags: ["paket", "perpanjangan"],
    incidentAt: null,
    dueDate: null,
    assigneeIds: ["adm-2"],
    memberIds: ["mem-103"],
    reporterId: "adm-2",
    comments: [
      {
        id: "c-1027-1",
        content: "Berikut rincian perpanjangan paket Pro dan opsi tambahan toko. Silakan kabari bila ada pertanyaan.",
        authorName: "Dewi Anggraini",
        authorAdminId: "adm-2",
        isEdited: false,
        createdAt: "2026-12-11T10:00:00+07:00",
      },
      {
        id: "c-1027-2",
        content: "Tiket ditutup otomatis setelah 3 hari tanpa balasan dari member.",
        authorName: "Sistem",
        authorAdminId: null,
        isEdited: false,
        createdAt: "2026-12-14T10:00:00+07:00",
      },
    ],
    createdAt: "2026-12-11T09:30:00+07:00",
    updatedAt: "2026-12-14T10:00:00+07:00",
    resolvedAt: "2026-12-14T10:00:00+07:00",
  },
  {
    id: "TKT-1045",
    ticketNumber: 1045,
    title: "Permintaan fitur: ekspor laporan scan ke spreadsheet",
    description: "Beberapa member meminta tombol ekspor pada halaman Monitoring Scan agar rekap harian bisa dibuka di spreadsheet.",
    priority: "LOW",
    status: "OPEN",
    category: "FEATURE_REQUEST",
    tags: ["ekspor", "laporan"],
    incidentAt: null,
    dueDate: "2027-01-15",
    assigneeIds: [],
    memberIds: ["mem-106", "mem-107"],
    reporterId: "adm-2",
    comments: [],
    createdAt: "2026-12-17T07:55:00+07:00",
    updatedAt: "2026-12-17T07:55:00+07:00",
    resolvedAt: null,
  },
  {
    id: "TKT-1044",
    ticketNumber: 1044,
    title: "Server antrean sinkronisasi pesanan lambat di jam sibuk",
    description:
      "Antrean sinkronisasi pesanan menumpuk antara pukul 09.00 dan 11.00. Perlu ditinjau kapasitas pekerja antrean dan jadwal sinkron massal.",
    priority: "CRITICAL",
    status: "IN_PROGRESS",
    category: "INFRASTRUCTURE",
    tags: ["sinkron", "antrean"],
    incidentAt: "2026-12-16",
    dueDate: "2026-12-18",
    assigneeIds: ["adm-3", "adm-1"],
    memberIds: [],
    reporterId: "adm-3",
    comments: [
      {
        id: "c-1044-1",
        content: "Kapasitas pekerja sudah dinaikkan sementara. Pemantauan lanjut sampai siang.",
        authorName: "Fajar Pratama",
        authorAdminId: "adm-3",
        isEdited: false,
        createdAt: "2026-12-17T09:40:00+07:00",
      },
    ],
    createdAt: "2026-12-16T16:00:00+07:00",
    updatedAt: "2026-12-17T09:40:00+07:00",
    resolvedAt: null,
  },
  {
    id: "TKT-1040",
    ticketNumber: 1040,
    title: "Siti Rahmawati belum menerima invoice bulan Desember",
    description: "Member Aplikasi Lama menyatakan invoice Desember belum masuk email. Perlu dicek alamat email tujuan dan status pengiriman.",
    priority: "MEDIUM",
    status: "IN_PROGRESS",
    category: "COMPLAINT",
    tags: ["invoice", "email"],
    incidentAt: "2026-12-14",
    dueDate: "2026-12-18",
    assigneeIds: ["adm-4"],
    memberIds: ["mem-105"],
    reporterId: "adm-4",
    comments: [],
    createdAt: "2026-12-14T14:20:00+07:00",
    updatedAt: "2026-12-16T10:05:00+07:00",
    resolvedAt: null,
  },
  {
    id: "TKT-1036",
    ticketNumber: 1036,
    title: "Rapikan modul pencatatan riwayat scan",
    description: "Modul riwayat scan memuat logika ganda antara layar detail dan daftar. Jadwalkan refactor agar mudah dirawat.",
    priority: "LOW",
    status: "PENDING",
    category: "TECH_DEBT",
    tags: ["refactor"],
    incidentAt: null,
    dueDate: null,
    assigneeIds: ["adm-3"],
    memberIds: [],
    reporterId: "adm-3",
    comments: [],
    createdAt: "2026-12-12T11:00:00+07:00",
    updatedAt: "2026-12-15T09:00:00+07:00",
    resolvedAt: null,
  },
  {
    id: "TKT-1033",
    ticketNumber: 1033,
    title: "Susun SOP serah terima member trial ke tim Sales",
    description: "Dokumentasikan langkah serah terima dari onboarding ke Sales: kapan, siapa, dan catatan apa yang wajib diisi.",
    priority: "MEDIUM",
    status: "OPEN",
    category: "INTERNAL_PROCESS",
    tags: ["sop", "trial"],
    incidentAt: null,
    dueDate: "2026-12-30",
    assigneeIds: ["adm-2"],
    memberIds: [],
    reporterId: "adm-1",
    comments: [],
    createdAt: "2026-12-11T15:30:00+07:00",
    updatedAt: "2026-12-11T15:30:00+07:00",
    resolvedAt: null,
  },
  {
    id: "TKT-1029",
    ticketNumber: 1029,
    title: "Tampilan daftar paket terpotong di layar kecil",
    description: "Kolom harga pada daftar paket terpotong di layar 360 px. Usulan: ubah ke tampilan kartu di bawah 768 px.",
    priority: "LOW",
    status: "RESOLVED",
    category: "IMPROVEMENT",
    tags: ["tampilan", "mobile"],
    incidentAt: null,
    dueDate: null,
    assigneeIds: ["adm-4"],
    memberIds: [],
    reporterId: "adm-4",
    comments: [],
    createdAt: "2026-12-09T09:00:00+07:00",
    updatedAt: "2026-12-11T16:00:00+07:00",
    resolvedAt: "2026-12-11T16:00:00+07:00",
  },
  {
    id: "TKT-1024",
    ticketNumber: 1024,
    title: "Rencana peluncuran paket Enterprise kuartal 1",
    description: "Kumpulkan kebutuhan fitur, harga, dan materi onboarding untuk paket Enterprise sebelum peluncuran kuartal pertama 2027.",
    priority: "HIGH",
    status: "IN_PROGRESS",
    category: "PLANNING",
    tags: ["paket", "enterprise"],
    incidentAt: null,
    dueDate: "2027-01-31",
    assigneeIds: ["adm-1", "adm-2"],
    memberIds: [],
    reporterId: "adm-1",
    comments: [],
    createdAt: "2026-12-08T10:00:00+07:00",
    updatedAt: "2026-12-16T13:00:00+07:00",
    resolvedAt: null,
  },
  {
    id: "TKT-1019",
    ticketNumber: 1019,
    title: "Pertanyaan cara mengganti nomor WhatsApp akun",
    description: "Warung Digital Nusantara bertanya cara mengganti nomor WhatsApp yang terhubung dengan akun.",
    priority: "LOW",
    status: "CLOSED",
    category: "OTHER",
    tags: [],
    incidentAt: null,
    dueDate: null,
    assigneeIds: ["adm-2"],
    memberIds: ["mem-104"],
    reporterId: "adm-2",
    comments: [],
    createdAt: "2026-12-04T09:00:00+07:00",
    updatedAt: "2026-12-06T09:00:00+07:00",
    resolvedAt: "2026-12-06T09:00:00+07:00",
  },
]

export function getTicket(id: string): Ticket | undefined {
  return tickets.find((t) => t.id === id)
}

export function getTicketAdmin(id: string): TicketAdmin | undefined {
  return ticketAdmins.find((a) => a.id === id)
}

export function getTicketMember(id: string): TicketMember | undefined {
  return ticketMemberDirectory.find((m) => m.id === id)
}
