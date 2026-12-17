/** Mock data for Checklist Rutin. Invented people and tasks; dates are written against MOCK_NOW (17 Des 2026). */

export type ChecklistFrequency = "daily" | "weekly" | "monthly" | "yearly"

export const CHECKLIST_FREQUENCIES: { value: ChecklistFrequency; label: string }[] = [
  { value: "daily", label: "Harian" },
  { value: "weekly", label: "Mingguan" },
  { value: "monthly", label: "Bulanan" },
  { value: "yearly", label: "Tahunan" },
]

export type ChecklistUser = { id: string; name: string; email: string }

export const checklistUsers: ChecklistUser[] = [
  { id: "u1", name: "Rina Kartika", email: "rina.kartika@sentra-admin.example" },
  { id: "u2", name: "Dimas Prakoso", email: "dimas.prakoso@sentra-admin.example" },
  { id: "u3", name: "Sari Wulandari", email: "sari.wulandari@sentra-admin.example" },
  { id: "u4", name: "Bagas Hartono", email: "bagas.hartono@sentra-admin.example" },
  { id: "u5", name: "Maya Lestari", email: "maya.lestari@sentra-admin.example" },
  { id: "u6", name: "Arif Nugroho", email: "arif.nugroho@sentra-admin.example" },
]

export type ChecklistCategory = {
  id: string
  name: string
  archived: boolean
  /** Whether any task ever used it; only an unused category can be deleted. */
  inUse: boolean
}

export const checklistCategories: ChecklistCategory[] = [
  { id: "c1", name: "Member & Trial", archived: false, inUse: true },
  { id: "c2", name: "Keuangan", archived: false, inUse: true },
  { id: "c3", name: "Integrasi Toko", archived: false, inUse: true },
  { id: "c4", name: "Dukungan", archived: false, inUse: true },
  { id: "c5", name: "Gudang", archived: false, inUse: false },
  { id: "c6", name: "Kampanye Lama", archived: true, inUse: true },
]

export type ChecklistCheck = { checkedAt: string; checkedById: string }

export type ChecklistTask = {
  id: string
  frequency: ChecklistFrequency
  name: string
  categoryId: string | null
  assigneeIds: string[]
  isActive: boolean
  /** Tick for the current period, or null when not done yet. */
  check: ChecklistCheck | null
  /** Only for deactivated tasks. */
  deactivatedAt?: string
  deactivatedById?: string
}

export const checklistTasks: ChecklistTask[] = [
  // Harian
  { id: "t1", frequency: "daily", name: "Cek chat member trial yang belum dibalas", categoryId: "c1", assigneeIds: ["u1", "u3"], isActive: true, check: { checkedAt: "2026-12-17T08:45:00+07:00", checkedById: "u3" } },
  { id: "t2", frequency: "daily", name: "Rekap pembayaran masuk kemarin", categoryId: "c2", assigneeIds: ["u2"], isActive: true, check: { checkedAt: "2026-12-17T09:10:00+07:00", checkedById: "u2" } },
  { id: "t3", frequency: "daily", name: "Pantau integrasi toko yang bermasalah", categoryId: "c3", assigneeIds: ["u4", "u6"], isActive: true, check: null },
  { id: "t4", frequency: "daily", name: "Balas tiket prioritas tinggi", categoryId: "c4", assigneeIds: ["u5"], isActive: true, check: null },
  { id: "t5", frequency: "daily", name: "Cek laporan masalah yang baru masuk", categoryId: "c4", assigneeIds: [], isActive: true, check: { checkedAt: "2026-12-17T09:30:00+07:00", checkedById: "u5" } },
  { id: "t6", frequency: "daily", name: "Kirim pengingat invoice jatuh tempo", categoryId: "c2", assigneeIds: ["u2", "u1"], isActive: true, check: null },
  { id: "t7", frequency: "daily", name: "Catat stok perlengkapan scanner", categoryId: null, assigneeIds: ["u6"], isActive: true, check: null },
  { id: "t8", frequency: "daily", name: "Follow up member onboarding hari ke-2", categoryId: "c1", assigneeIds: ["u3"], isActive: false, check: null, deactivatedAt: "2026-12-08T14:20:00+07:00", deactivatedById: "u1" },
  // Mingguan
  { id: "t9", frequency: "weekly", name: "Review member yang tidak aktif 7 hari", categoryId: "c1", assigneeIds: ["u1"], isActive: true, check: { checkedAt: "2026-12-15T11:00:00+07:00", checkedById: "u1" } },
  { id: "t10", frequency: "weekly", name: "Rekonsiliasi invoice mingguan", categoryId: "c2", assigneeIds: ["u2", "u4"], isActive: true, check: null },
  { id: "t11", frequency: "weekly", name: "Audit token integrasi yang akan expired", categoryId: "c3", assigneeIds: ["u6"], isActive: true, check: null },
  { id: "t12", frequency: "weekly", name: "Rapat evaluasi tiket terbuka", categoryId: "c4", assigneeIds: ["u5", "u3"], isActive: true, check: { checkedAt: "2026-12-16T15:30:00+07:00", checkedById: "u5" } },
  { id: "t13", frequency: "weekly", name: "Bersihkan data trial yang diarsipkan", categoryId: null, assigneeIds: [], isActive: true, check: null },
  { id: "t14", frequency: "weekly", name: "Kirim materi promo ke tim sales", categoryId: "c6", assigneeIds: ["u3"], isActive: false, check: null, deactivatedAt: "2026-11-20T10:05:00+07:00", deactivatedById: "u1" },
  // Bulanan
  { id: "t15", frequency: "monthly", name: "Tutup buku dan rekap pendapatan bulanan", categoryId: "c2", assigneeIds: ["u2"], isActive: true, check: null },
  { id: "t16", frequency: "monthly", name: "Laporan retensi member ke pimpinan", categoryId: "c1", assigneeIds: ["u1", "u3"], isActive: true, check: null },
  { id: "t17", frequency: "monthly", name: "Evaluasi performa integrasi tiap Marketplace", categoryId: "c3", assigneeIds: ["u4"], isActive: true, check: { checkedAt: "2026-12-10T16:00:00+07:00", checkedById: "u4" } },
  { id: "t18", frequency: "monthly", name: "Perbarui artikel bantuan yang usang", categoryId: "c4", assigneeIds: ["u5"], isActive: true, check: null },
  // Tahunan
  { id: "t19", frequency: "yearly", name: "Tinjau ulang harga dan paket langganan", categoryId: "c2", assigneeIds: ["u1", "u2"], isActive: true, check: null },
  { id: "t20", frequency: "yearly", name: "Audit akses akun admin", categoryId: null, assigneeIds: ["u6"], isActive: true, check: null },
  { id: "t21", frequency: "yearly", name: "Perpanjang kontrak vendor perangkat scan", categoryId: "c5", assigneeIds: ["u4"], isActive: true, check: null },
]

export type ChecklistPeriod = { id: string; label: string }

/** Label of the running period per frequency. */
export const currentPeriodLabel: Record<ChecklistFrequency, string> = {
  daily: "Kamis, 17 Desember 2026",
  weekly: "14 – 20 Desember 2026",
  monthly: "Desember 2026",
  yearly: "2026",
}

/** Past periods that can be opened in the log, newest first. */
export const logPeriods: Record<ChecklistFrequency, ChecklistPeriod[]> = {
  daily: [
    { id: "d-16", label: "Rabu, 16 Desember 2026" },
    { id: "d-15", label: "Selasa, 15 Desember 2026" },
    { id: "d-14", label: "Senin, 14 Desember 2026" },
  ],
  weekly: [
    { id: "w-1", label: "7 – 13 Desember 2026" },
    { id: "w-2", label: "30 November – 6 Desember 2026" },
    { id: "w-3", label: "23 – 29 November 2026" },
  ],
  monthly: [
    { id: "m-1", label: "November 2026" },
    { id: "m-2", label: "Oktober 2026" },
    { id: "m-3", label: "September 2026" },
  ],
  yearly: [
    { id: "y-1", label: "2025" },
    { id: "y-2", label: "2024" },
  ],
}

export type ChecklistLogRow = {
  id: string
  name: string
  categoryId: string | null
  assigneeIds: string[]
  check: ChecklistCheck | null
}

const periodEnd: Record<string, string> = {
  "d-16": "2026-12-16", "d-15": "2026-12-15", "d-14": "2026-12-14",
  "w-1": "2026-12-12", "w-2": "2026-12-05", "w-3": "2026-11-28",
  "m-1": "2026-11-30", "m-2": "2026-10-31", "m-3": "2026-09-30",
  "y-1": "2025-12-30", "y-2": "2024-12-30",
}

/**
 * The state of a past period: the tasks of that frequency as they were then, with a deterministic
 * tick pattern (no randomness, so server and browser render the same).
 */
export function getLogRows(frequency: ChecklistFrequency, periodId: string): ChecklistLogRow[] {
  const base = checklistTasks.filter((t) => t.frequency === frequency)
  const end = periodEnd[periodId] ?? "2026-12-16"
  return base.map((t, i) => {
    const seed = (i + periodId.length + periodId.charCodeAt(periodId.length - 1)) % 4
    const checker = t.assigneeIds[0] ?? checklistUsers[(i + 1) % checklistUsers.length].id
    return {
      id: t.id,
      name: t.name,
      categoryId: t.categoryId,
      assigneeIds: t.assigneeIds,
      check: seed === 0 ? null : { checkedAt: `${end}T1${seed}:15:00+07:00`, checkedById: checker },
    }
  })
}
