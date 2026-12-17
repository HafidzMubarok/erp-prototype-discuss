/** Mock help-centre articles for the Artikel screens (all invented). Dates are relative to MOCK_NOW. */

export type ArticleStatus = "draft" | "published"

export type Article = {
  id: string
  title: string
  slug: string
  excerpt: string
  /** Body as simple HTML (headings, lists, links), rendered by the prototype's rich-text editor. */
  content: string
  author: string
  status: ArticleStatus
  /** ISO string with offset; `null` while the article has never been published. */
  publishedAt: string | null
  updatedAt: string
}

export const ARTICLE_STATUS_LABEL: Record<ArticleStatus, string> = {
  draft: "Draft",
  published: "Published",
}

/** Names offered as author suggestions in the form (free text is still allowed). */
export const ARTICLE_AUTHORS = [
  "Rina Kartika",
  "Bagas Wicaksono",
  "Dewi Anggraini",
  "Hendra Saputra",
  "Maya Puspita",
] as const

export const articles: Article[] = [
  {
    id: "art-001",
    title: "Cara memulai scan resi pertama Anda",
    slug: "cara-memulai-scan-resi-pertama",
    excerpt: "Panduan singkat menyiapkan perangkat dan melakukan scan resi pertama dari awal sampai selesai.",
    content:
      "<h2>Persiapan</h2><p>Pastikan perangkat scan sudah terhubung dan toko Anda sudah terintegrasi.</p><ul><li>Hubungkan scanner atau gunakan kamera</li><li>Pilih toko yang akan diproses</li><li>Mulai scan</li></ul><h2>Melakukan scan</h2><p>Arahkan kamera ke barcode resi sampai terdengar bunyi konfirmasi.</p>",
    author: "Rina Kartika",
    status: "published",
    publishedAt: "2026-11-02T09:00:00+07:00",
    updatedAt: "2026-12-16T15:20:00+07:00",
  },
  {
    id: "art-002",
    title: "Menghubungkan toko Marketplace A ke akun Anda",
    slug: "menghubungkan-toko-marketplace-a",
    excerpt: "Langkah demi langkah mengintegrasikan toko Marketplace A, termasuk cara memperbarui izin yang kedaluwarsa.",
    content:
      "<h2>Sebelum mulai</h2><p>Siapkan akun penjual Marketplace A dengan peran pemilik toko.</p><ol><li>Buka menu Integrasi Toko</li><li>Pilih Marketplace A</li><li>Masuk dan setujui izin akses</li></ol><blockquote>Izin akses perlu diperbarui secara berkala agar sinkronisasi tidak berhenti.</blockquote>",
    author: "Bagas Wicaksono",
    status: "published",
    publishedAt: "2026-10-18T10:30:00+07:00",
    updatedAt: "2026-12-10T11:05:00+07:00",
  },
  {
    id: "art-003",
    title: "Mengatasi resi yang ditolak saat scan",
    slug: "mengatasi-resi-ditolak-saat-scan",
    excerpt: "Daftar penyebab umum resi ditolak dan cara memperbaikinya dengan cepat.",
    content:
      "<h2>Penyebab umum</h2><ul><li>Resi sudah pernah di-scan</li><li>Pesanan sudah dibatalkan pembeli</li><li>Kurir belum terdaftar di akun</li></ul><p>Cek status pesanan di marketplace sebelum mencoba kembali.</p>",
    author: "Dewi Anggraini",
    status: "published",
    publishedAt: "2026-11-20T08:00:00+07:00",
    updatedAt: "2026-12-14T09:45:00+07:00",
  },
  {
    id: "art-004",
    title: "Memahami paket langganan dan batas scan",
    slug: "memahami-paket-langganan-dan-batas-scan",
    excerpt: "Perbedaan paket Basic, Standar, Pro, dan Premium beserta batas scan bulanannya.",
    content:
      "<h2>Pilihan paket</h2><p>Setiap paket memiliki batas scan bulanan yang berbeda.</p><ul><li><b>Basic</b> untuk toko kecil</li><li><b>Standar</b> untuk toko berkembang</li><li><b>Pro</b> dan <b>Premium</b> untuk volume tinggi</li></ul>",
    author: "Hendra Saputra",
    status: "draft",
    publishedAt: null,
    updatedAt: "2026-12-15T16:10:00+07:00",
  },
  {
    id: "art-005",
    title: "Menambahkan kode kurir baru untuk Marketplace B",
    slug: "menambahkan-kode-kurir-marketplace-b",
    excerpt: "Cara mendaftarkan kode kurir yang belum dikenali sistem agar resi dapat dibaca.",
    content:
      "<h2>Kapan diperlukan</h2><p>Jika resi dari kurir tertentu selalu gagal terbaca, kemungkinan kodenya belum terdaftar.</p><p>Hubungi tim kami dengan menyebutkan nama kurir dan marketplace.</p>",
    author: "Maya Puspita",
    status: "published",
    publishedAt: "2026-09-30T13:00:00+07:00",
    updatedAt: "2026-11-28T14:00:00+07:00",
  },
  {
    id: "art-006",
    title: "Panduan laporan scan harian dan bulanan",
    slug: "panduan-laporan-scan-harian-bulanan",
    excerpt: "Membaca laporan jumlah scan, packing, dan retur untuk memantau kinerja gudang.",
    content:
      "<h2>Laporan harian</h2><p>Menampilkan jumlah scan per toko dan per kurir.</p><h2>Laporan bulanan</h2><p>Dapat diunduh dalam format spreadsheet untuk dibagikan ke tim.</p>",
    author: "Rina Kartika",
    status: "draft",
    publishedAt: null,
    updatedAt: "2026-12-12T10:30:00+07:00",
  },
  {
    id: "art-007",
    title: "Cara mengelola retur dan pembatalan pesanan",
    slug: "cara-mengelola-retur-dan-pembatalan",
    excerpt: "Alur penanganan pesanan retur dan dibatalkan agar stok tetap akurat.",
    content:
      "<h2>Pesanan dibatalkan</h2><p>Scan resi akan ditandai otomatis jika pembeli membatalkan pesanan.</p><h2>Retur</h2><p>Gunakan mode retur untuk mencatat barang yang kembali ke gudang.</p>",
    author: "Bagas Wicaksono",
    status: "published",
    publishedAt: "2026-11-10T09:15:00+07:00",
    updatedAt: "2026-12-05T13:25:00+07:00",
  },
  {
    id: "art-008",
    title: "Mengundang anggota tim dan mengatur hak akses",
    slug: "mengundang-anggota-tim-dan-hak-akses",
    excerpt: "Tambahkan staf gudang atau admin dan atur apa saja yang boleh mereka lakukan.",
    content:
      "<h2>Mengundang anggota</h2><p>Masukkan email anggota tim, lalu pilih perannya.</p><ul><li>Pemilik</li><li>Admin</li><li>Staf gudang</li></ul>",
    author: "Dewi Anggraini",
    status: "draft",
    publishedAt: null,
    updatedAt: "2026-12-17T08:40:00+07:00",
  },
  {
    id: "art-009",
    title: "Tanya jawab: sinkronisasi pesanan terlambat",
    slug: "tanya-jawab-sinkronisasi-pesanan-terlambat",
    excerpt: "Jawaban atas pertanyaan yang paling sering diajukan seputar pesanan yang belum muncul.",
    content:
      "<h2>Pesanan belum muncul?</h2><p>Sinkronisasi biasanya berjalan setiap beberapa menit. Jika lebih dari 30 menit, periksa status izin toko di menu Integrasi Toko.</p>",
    author: "Hendra Saputra",
    status: "published",
    publishedAt: "2026-12-01T11:00:00+07:00",
    updatedAt: "2026-12-01T11:00:00+07:00",
  },
]

export function findArticle(id: string | null | undefined): Article {
  return articles.find((a) => a.id === id) ?? articles[0]
}
