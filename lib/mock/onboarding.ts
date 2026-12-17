/**
 * Mock data for Onboarding (hidden page). Invented members; dates are written against MOCK_NOW (17 Des 2026).
 * "Prioritas 7 Hari" is the neutral name of the source's 7-day follow-up programme.
 */

export type OnboardingVersion = "baru" | "lama"
export type OnboardingStatus = "active" | "risk" | "danger" | "success" | "failed"
export type OnboardingSource = "whatsapp" | "pelanggan-lama" | "pencarian" | "teman" | "lainnya"
export type OnboardingMarketplace = "A" | "B" | "C" | "D" | "E" | "manual"

export const versionOptions: { key: OnboardingVersion; label: string }[] = [
  { key: "baru", label: "Aplikasi Baru" },
  { key: "lama", label: "Aplikasi Lama" },
]

export const sourceOptions: { key: OnboardingSource; label: string }[] = [
  { key: "whatsapp", label: "WhatsApp" },
  { key: "pelanggan-lama", label: "Pelanggan Lama" },
  { key: "pencarian", label: "Pencarian" },
  { key: "teman", label: "Teman" },
  { key: "lainnya", label: "Lainnya" },
]

export const marketplaceOptions: { key: OnboardingMarketplace; label: string }[] = [
  { key: "A", label: "Marketplace A" },
  { key: "B", label: "Marketplace B" },
  { key: "C", label: "Marketplace C" },
  { key: "D", label: "Marketplace D" },
  { key: "E", label: "Marketplace E" },
  { key: "manual", label: "Manual" },
]

export const statusOptions: { key: OnboardingStatus; label: string }[] = [
  { key: "active", label: "Aktif" },
  { key: "risk", label: "Berisiko" },
  { key: "danger", label: "Bahaya" },
  { key: "success", label: "Berhasil" },
  { key: "failed", label: "Gagal" },
]

export const stepOptions: { key: string; label: string }[] = [
  { key: "0", label: "Hari 0 - Aktifkan akun" },
  { key: "1", label: "Hari 1" },
  { key: "2", label: "Hari 2" },
  { key: "3", label: "Hari 3" },
  { key: "4", label: "Hari 4" },
  { key: "5", label: "Hari 5" },
  { key: "6", label: "Hari 6 - Tindak lanjut" },
  { key: "7", label: "Hari 7" },
]

export type OnboardingMember = {
  id: string
  name: string
  phone: string
  email: string
  planName: string
  /** Monthly price in Rupiah. */
  planPrice: number
}

export type OnboardingRow = {
  id: string
  member: OnboardingMember
  version: OnboardingVersion
  source: OnboardingSource
  marketplaces: OnboardingMarketplace[]
  /** ISO date of the trial-to-paid conversion, or null. */
  konversiDate: string | null
  step: number
  status: OnboardingStatus
  note: string
  tutorialDate: string | null
  meetingDate: string | null
}

const m = (id: string, name: string, phone: string, planName: string, planPrice: number): OnboardingMember => ({
  id,
  name,
  phone,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@sentra-admin.example`,
  planName,
  planPrice,
})

export const onboardingRows: OnboardingRow[] = [
  { id: "ob-01", member: m("mb-101", "Anggun Pertiwi", "0812-5550-1101", "Pro", 349000), version: "baru", source: "whatsapp", marketplaces: ["A", "B"], konversiDate: "2026-12-17", step: 0, status: "active", note: "Sudah dihubungi, jadwal tutorial besok.", tutorialDate: "2026-12-18", meetingDate: null },
  { id: "ob-02", member: m("mb-102", "Bayu Firmansyah", "0813-5550-1102", "Standar", 199000), version: "baru", source: "pencarian", marketplaces: ["A"], konversiDate: "2026-12-16", step: 1, status: "active", note: "", tutorialDate: null, meetingDate: null },
  { id: "ob-03", member: m("mb-103", "Cahya Nirmala", "0857-5550-1103", "Premium", 599000), version: "baru", source: "pelanggan-lama", marketplaces: ["A", "C", "D"], konversiDate: "2026-12-15", step: 2, status: "active", note: "Tertarik menambah admin gudang.", tutorialDate: "2026-12-16", meetingDate: "2026-12-16" },
  { id: "ob-04", member: m("mb-104", "Dewangga Putra", "0821-5550-1104", "Basic", 99000), version: "baru", source: "teman", marketplaces: ["B"], konversiDate: "2026-12-14", step: 3, status: "risk", note: "Belum scan sama sekali, perlu telepon.", tutorialDate: "2026-12-15", meetingDate: null },
  { id: "ob-05", member: m("mb-105", "Elsa Maharani", "0878-5550-1105", "Pro", 349000), version: "lama", source: "whatsapp", marketplaces: ["A", "E"], konversiDate: "2026-12-13", step: 4, status: "active", note: "", tutorialDate: "2026-12-14", meetingDate: "2026-12-15" },
  { id: "ob-06", member: m("mb-106", "Farhan Maulana", "0896-5550-1106", "Standar", 199000), version: "baru", source: "lainnya", marketplaces: ["manual"], konversiDate: "2026-12-12", step: 5, status: "danger", note: "Tidak merespons 2 hari. Eskalasi ke pimpinan.", tutorialDate: null, meetingDate: null },
  { id: "ob-07", member: m("mb-107", "Gina Safitri", "0811-5550-1107", "Pro", 349000), version: "baru", source: "pencarian", marketplaces: ["A", "B"], konversiDate: "2026-12-11", step: 6, status: "active", note: "Scan rutin berjalan baik.", tutorialDate: "2026-12-11", meetingDate: "2026-12-12" },
  { id: "ob-08", member: m("mb-108", "Hari Susanto", "0819-5550-1108", "Premium", 599000), version: "baru", source: "pelanggan-lama", marketplaces: ["A", "B", "C"], konversiDate: "2026-12-10", step: 7, status: "success", note: "Onboarding selesai, masuk member aktif.", tutorialDate: "2026-12-10", meetingDate: "2026-12-11" },
  { id: "ob-09", member: m("mb-109", "Indah Kusumawati", "0822-5550-1109", "Basic", 99000), version: "lama", source: "teman", marketplaces: ["C"], konversiDate: "2026-12-08", step: 7, status: "failed", note: "Memutuskan berhenti, alasan: volume pesanan kecil.", tutorialDate: null, meetingDate: null },
  { id: "ob-10", member: m("mb-110", "Jaya Kurniawan", "0838-5550-1110", "Standar", 199000), version: "baru", source: "whatsapp", marketplaces: ["D"], konversiDate: "2026-12-14", step: 3, status: "active", note: "", tutorialDate: "2026-12-15", meetingDate: null },
  { id: "ob-11", member: m("mb-111", "Kania Rahayu", "0852-5550-1111", "Pro", 349000), version: "baru", source: "pencarian", marketplaces: ["A", "E"], konversiDate: null, step: 0, status: "active", note: "Belum ada tanggal konversi.", tutorialDate: null, meetingDate: null },
  { id: "ob-12", member: m("mb-112", "Lintang Wibowo", "0877-5550-1112", "Standar", 199000), version: "lama", source: "lainnya", marketplaces: ["B", "manual"], konversiDate: "2026-12-12", step: 5, status: "risk", note: "Integrasi Marketplace B gagal, menunggu token baru.", tutorialDate: "2026-12-13", meetingDate: null },
  { id: "ob-13", member: m("mb-113", "Mulyadi Saputra", "0813-5550-1113", "Pro", 349000), version: "baru", source: "whatsapp", marketplaces: ["A"], konversiDate: "2026-12-09", step: 7, status: "danger", note: "Evaluasi hari ke-7: scan masih jarang.", tutorialDate: "2026-12-09", meetingDate: "2026-12-10" },
]

/** Members that can be picked in "Buat Onboarding", per app version. */
export const onboardingCandidates: Record<OnboardingVersion, OnboardingMember[]> = {
  baru: [
    m("mb-201", "Nadia Permatasari", "0812-5550-2201", "Pro", 349000),
    m("mb-202", "Oscar Hermawan", "0821-5550-2202", "Standar", 199000),
    m("mb-203", "Prisca Handayani", "0857-5550-2203", "Premium", 599000),
  ],
  lama: [
    m("mb-301", "Qori Anwar", "0878-5550-3301", "Basic", 99000),
    m("mb-302", "Ratna Dewanti", "0896-5550-3302", "Standar", 199000),
  ],
}

// ---------------------------------------------------------------------------
// Onboarding progress checklist (detail dialog)
// ---------------------------------------------------------------------------

export type ProgressStep = { id: string; number?: number; label: string; subSteps?: { id: string; label: string }[] }
export type ProgressSection = { id: string; title: string; steps: ProgressStep[] }

export const progressSections: ProgressSection[] = [
  {
    id: "preparation",
    title: "Yang perlu disiapkan",
    steps: [
      { id: "p1", number: 1, label: "Alat scan" },
      { id: "p2", number: 2, label: "Sudah menonton tutorial?" },
    ],
  },
  {
    id: "tutorial",
    title: "Tutorial",
    steps: [
      { id: "t1", number: 1, label: "Integrasi Marketplace B" },
      { id: "t2", number: 2, label: "Integrasi Marketplace A" },
      { id: "t3", number: 3, label: "Tambah admin" },
      {
        id: "t4",
        number: 4,
        label: "Dashboard",
        subSteps: [
          { id: "t4-1", label: "Pilih admin" },
          { id: "t4-2", label: "Periode" },
          { id: "t4-3", label: "Cara baca Dashboard" },
        ],
      },
    ],
  },
  {
    id: "normal-flow",
    title: "Alur Normal",
    steps: [
      { id: "n1", number: 1, label: "Pesanan baru", subSteps: [{ id: "n1-1", label: "Kurir > Belum terdaftar" }] },
      {
        id: "n2",
        number: 2,
        label: "Scan resi",
        subSteps: [
          { id: "n2-1", label: "Coba scan 5 resi (manual/yang ada)" },
          { id: "n2-2", label: "Uji paket dibatalkan (salin resi dari menu cancel)" },
          { id: "n2-3", label: "Cek silang ke Dashboard bagian resi" },
        ],
      },
      {
        id: "n3",
        number: 3,
        label: "Scan packing",
        subSteps: [
          { id: "n3-1", label: "Coba scan 5 resi (manual/yang ada)" },
          { id: "n3-2", label: "Cek silang ke Dashboard bagian packing" },
        ],
      },
      {
        id: "n4",
        number: 4,
        label: "Pengiriman",
        subSteps: [
          { id: "n4-1", label: "Dikirim" },
          { id: "n4-2", label: "Diterima" },
          { id: "n4-3", label: "Selesai" },
        ],
      },
    ],
  },
  {
    id: "abnormal-flow",
    title: "Alur Abnormal",
    steps: [
      { id: "a5", number: 5, label: "Retur", subSteps: [{ id: "a5-1", label: "Transit" }, { id: "a5-2", label: "Diterima" }] },
      { id: "a6", number: 6, label: "Cancel (Dibatalkan)", subSteps: [{ id: "a6-1", label: "Transit" }, { id: "a6-2", label: "Dibatalkan" }] },
    ],
  },
  {
    id: "other",
    title: "Lainnya",
    steps: [
      { id: "o7", number: 7, label: "Pelacakan" },
      { id: "o8", number: 8, label: "Riwayat" },
      { id: "o9", number: 9, label: "Laporan", subSteps: [{ id: "o9-1", label: "Laporan per proses" }, { id: "o9-2", label: "Unduh Excel" }] },
      { id: "o10", number: 10, label: "Pasang di HP" },
    ],
  },
]

// ---------------------------------------------------------------------------
// Prioritas 7 Hari (follow-up programme)
// ---------------------------------------------------------------------------

export type PriorityTodo = { id: string; label: string; subItems?: { id: string; label: string }[] }
export type PriorityDay = {
  /** 1-7, or 0 for the retention plan. */
  day: number
  title: string
  goal?: string
  todos: PriorityTodo[]
  warnings: string[]
}

export const RETENSI_DAY = 0

export const priorityDays: PriorityDay[] = [
  {
    day: 1,
    title: "Onboarding",
    todos: [
      {
        id: "pr-h1-1",
        label: "Sesi telepon/meet dengan tim onboarding atau pimpinan",
        subItems: [
          { id: "pr-h1-1a", label: "a. Fokus integrasi marketplace" },
          { id: "pr-h1-1b", label: "b. Member scan 1-2 kali" },
          { id: "pr-h1-1c", label: "c. Baca dashboard" },
          { id: "pr-h1-1d", label: "d. Penjelasan alur normal" },
          { id: "pr-h1-1e", label: "e. Penjelasan alur abnormal" },
        ],
      },
    ],
    warnings: [
      "Jika integrasi gagal, itu sudah menjadi tanda risiko.",
      "Jika sudah meet tetapi belum mau integrasi, kirim video tutorial integrasi.",
    ],
  },
  {
    day: 2,
    title: "Scan Harian",
    goal: "Member berhasil scan banyak (cek resi / packing)",
    todos: [
      { id: "pr-h2-1", label: "Kirim video scan alur normal (tutorial scan)" },
      { id: "pr-h2-2", label: "Siaga untuk pertanyaan/kendala" },
      { id: "pr-h2-3", label: "Jika belum scan, tindak lanjuti" },
    ],
    warnings: [
      "Jika belum scan, tindak lanjuti.",
      "Jika sore hari ke-2 member belum berhasil scan sejak trial, ajak telepon.",
    ],
  },
  {
    day: 3,
    title: "Cek Aktif",
    goal: "Member aktif scan lebih dari 2 hari",
    todos: [{ id: "pr-h3-1", label: "Pastikan tidak ada error atau kendala yang dilaporkan" }],
    warnings: [
      "Jika salah satu ada kendala, chat dulu lalu tindak lanjuti.",
      "Titik kritis pertama: jika tidak scan sama sekali, chat dulu dan telepon hari itu juga.",
      "Toleransi 1 hari jika tidak merespons, jadi hari ke-4 masih dihitung hari ke-3.",
    ],
  },
  {
    day: 4,
    title: "Pendalaman Retur & Cancel",
    goal: "Member paham menu retur dan cancel",
    todos: [
      { id: "pr-h4-1", label: "Kirim video tutorial retur dan cancel" },
      { id: "pr-h4-2", label: "Siaga untuk pertanyaan/kendala" },
    ],
    warnings: [],
  },
  {
    day: 5,
    title: "Pendalaman Laporan & Unduh Excel",
    goal: "Member paham menu Laporan & Unduh Excel",
    todos: [
      { id: "pr-h5-1", label: "Kirim video tutorial laporan dan unduh Excel" },
      { id: "pr-h5-2", label: "Siaga untuk pertanyaan/kendala" },
    ],
    warnings: [],
  },
  {
    day: 6,
    title: "Cek Progress",
    todos: [{ id: "pr-h6-1", label: "Cek apakah ada tiket masuk yang masih menggantung" }],
    warnings: [
      "Jika hari ke-4 aman, tidak masalah; jika ada masalah, tindak lanjuti dulu lalu ajak telepon oleh pimpinan.",
    ],
  },
  {
    day: 7,
    title: "Evaluasi",
    goal: "Member sukses onboarding",
    todos: [
      { id: "pr-h7-1", label: "Tanya pengalaman memakai aplikasi (opsional)" },
      { id: "pr-h7-2", label: "Apakah selama pemakaian ada kendala?" },
      { id: "pr-h7-3", label: "Ada yang masih bingung?" },
      { id: "pr-h7-4", label: "Rekap yang sudah dicapai member: integrasi, scan rutin, laporan" },
      { id: "pr-h7-5", label: "Jika sukses, member masuk ke member aktif" },
    ],
    warnings: ["Jika masih ada kendala atau ada yang belum sukses, chat dulu lalu ajak telepon oleh pimpinan."],
  },
  {
    day: RETENSI_DAY,
    title: "Rencana Retensi",
    goal: "Retensi berhasil, member kembali ke jalur onboarding (melanjutkan)",
    todos: [
      { id: "pr-h0-1", label: "Jadwalkan telepon oleh pimpinan" },
      { id: "pr-h0-2", label: "Tanyakan kendala dan alasan" },
      { id: "pr-h0-3", label: "Perpanjang masa onboarding jika diperlukan" },
      { id: "pr-h0-4", label: "Jika retensi selesai, catat di tiket" },
    ],
    warnings: ["Jika gagal/member tidak mau: tanyakan alasan.", "Masukkan ke data untuk perbaikan sistem onboarding."],
  },
]

export type PriorityActivities = {
  hasIntegrationA: boolean
  hasIntegrationB: boolean
  hasScanVerified: boolean
  /** Scan count in the first 7 days. */
  scanCount7Days: number | null
  activeScanDays: number | null
  scanPer5Days: { date: string; count: number }[] | null
  hasScanReturned: boolean
  hasScanCancelled: boolean
  hasReportGenerated: boolean
}

/** Deterministic activity figures derived from the row's step and status (no randomness). */
export function getPriorityActivities(row: OnboardingRow): PriorityActivities {
  if (!row.konversiDate) {
    return {
      hasIntegrationA: false,
      hasIntegrationB: false,
      hasScanVerified: false,
      scanCount7Days: null,
      activeScanDays: null,
      scanPer5Days: null,
      hasScanReturned: false,
      hasScanCancelled: false,
      hasReportGenerated: false,
    }
  }
  const weak = row.status === "danger" || row.status === "failed" || row.status === "risk"
  const base = weak ? 3 : 14
  const start = new Date(`${row.konversiDate}T00:00:00Z`).getTime()
  const scanPer5Days = Array.from({ length: 5 }, (_, i) => ({
    date: new Date(start + (i + 1) * 86_400_000).toISOString().slice(0, 10),
    count: Math.max(0, base * (i + 1) - (i % 2) * 5 - (weak ? i : 0)),
  }))
  return {
    hasIntegrationA: row.marketplaces.includes("A"),
    hasIntegrationB: row.marketplaces.includes("B"),
    hasScanVerified: row.step >= 1 && row.status !== "failed",
    scanCount7Days: row.step * base,
    activeScanDays: weak ? 1 : Math.min(row.step, 5),
    scanPer5Days,
    hasScanReturned: row.step >= 5 && !weak,
    hasScanCancelled: row.step >= 4 && !weak,
    hasReportGenerated: row.step >= 6 && row.status === "success",
  }
}
