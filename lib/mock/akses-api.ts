/** Mock API access tokens for /settings/akses-api. Everything here is invented. */

export type ApiScope = {
  key: string
  label: string
  description: string
  /** Hourly call limit shown next to the scope. */
  limitPerHour: number
  /** Shown as a caution under the scope. */
  warning?: string
}

export const API_SCOPES: ApiScope[] = [
  { key: "laporan.baca", label: "Baca laporan", description: "Membaca ringkasan laporan dan angka dashboard.", limitPerHour: 600 },
  { key: "member.baca", label: "Baca data member", description: "Membaca daftar dan detail member.", limitPerHour: 300, warning: "Memuat data kontak member. Beri hanya jika benar-benar dipakai." },
  { key: "tiket.baca", label: "Baca tiket", description: "Membaca daftar dan isi tiket.", limitPerHour: 300 },
  { key: "tiket.komentar", label: "Komentar tiket", description: "Menambah komentar pada tiket yang ada.", limitPerHour: 60 },
  { key: "tiket.buat", label: "Buat tiket", description: "Membuat tiket baru atas nama klien.", limitPerHour: 30, warning: "Tiket yang dibuat masuk ke antrean tim." },
  { key: "masalah.kirim", label: "Kirim laporan masalah", description: "Mengirim Laporan Masalah ke tim.", limitPerHour: 30 },
]

export type ApiToken = {
  id: number
  name: string
  /** Fake display prefix; not a real key format. */
  prefix: string
  scopes: string[]
  createdAt: string
  createdBy: string
  lastUsedAt: string | null
  callsLastHour: number
  status: "aktif" | "dicabut" | "kedaluwarsa"
}

export const apiTokens: ApiToken[] = [
  { id: 1, name: "Skrip laporan harian", prefix: "demo-1a2b", scopes: ["laporan.baca", "member.baca"], createdAt: "2026-10-05T09:00:00+07:00", createdBy: "rina.kartika@sentra-admin.example", lastUsedAt: "2026-12-17T09:45:00+07:00", callsLastHour: 42, status: "aktif" },
  { id: 2, name: "Asisten tim CS", prefix: "demo-3c4d", scopes: ["tiket.baca", "tiket.komentar", "tiket.buat"], createdAt: "2026-11-12T14:20:00+07:00", createdBy: "bagas.pratama@sentra-admin.example", lastUsedAt: "2026-12-17T08:10:00+07:00", callsLastHour: 7, status: "aktif" },
  { id: 3, name: "Dasbor tim sales", prefix: "demo-5e6f", scopes: ["laporan.baca"], createdAt: "2026-09-01T10:00:00+07:00", createdBy: "rina.kartika@sentra-admin.example", lastUsedAt: "2026-12-10T16:30:00+07:00", callsLastHour: 0, status: "kedaluwarsa" },
  { id: 4, name: "Uji coba vendor lama", prefix: "demo-7a8b", scopes: ["member.baca", "masalah.kirim"], createdAt: "2026-08-20T11:00:00+07:00", createdBy: "dewi.lestari@sentra-admin.example", lastUsedAt: "2026-09-30T12:00:00+07:00", callsLastHour: 0, status: "dicabut" },
]

/** Clearly fake token shown once after "Buat Token" (prototype only). */
export const DEMO_TOKEN = "demo-token-xxxx-0000"
