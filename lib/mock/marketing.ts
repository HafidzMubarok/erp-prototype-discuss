/**
 * Mock data for Marketing: Organik (social media), Affiliate and Partner.
 *
 * Everything is invented: handles, companies, people, links (reserved `.example` domains) and
 * figures. Dates are written against the fixed mock clock (`MOCK_NOW`, 17 Des 2026).
 */

// ─── Shared ──────────────────────────────────────────────────────────────────

/** Team members that can be PIC of a content item or partner. Invented. */
export type Pic = { email: string; name: string }

export const TEAM: Pic[] = [
  { email: "rina.kartika@sentra-admin.example", name: "Rina Kartika" },
  { email: "bayu.pratama@sentra-admin.example", name: "Bayu Pratama" },
  { email: "sinta.maharani@sentra-admin.example", name: "Sinta Maharani" },
  { email: "dimas.aryo@sentra-admin.example", name: "Dimas Aryo" },
]

// ─── Organik ─────────────────────────────────────────────────────────────────

/** `short` and `tone` mark the platform on the "Semua" calendar (tone indexes a chart token). */
export const SOCIAL_PLATFORMS = [
  { value: "instagram", label: "Instagram", short: "IG" },
  { value: "tiktok", label: "TikTok", short: "TT" },
  { value: "threads", label: "Threads", short: "TH" },
  { value: "youtube", label: "YouTube", short: "YT" },
  { value: "facebook", label: "Facebook", short: "FB" },
] as const

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]["value"]

export const CONTENT_FORMATS = [
  { value: "reel", label: "Reel" },
  { value: "carousel", label: "Carousel" },
  { value: "single-post", label: "Single post" },
  { value: "story", label: "Story" },
  { value: "thread", label: "Thread" },
  { value: "video", label: "Video" },
  { value: "live", label: "Live" },
  { value: "other", label: "Lainnya" },
] as const

export type ContentFormat = (typeof CONTENT_FORMATS)[number]["value"]

/** In workflow order; "Dibatalkan" last. */
export const CONTENT_STATUSES = [
  { value: "idea", label: "Ide" },
  { value: "draft", label: "Draft" },
  { value: "scheduled", label: "Terjadwal" },
  { value: "published", label: "Published" },
  { value: "cancelled", label: "Dibatalkan" },
] as const

export type ContentStatus = (typeof CONTENT_STATUSES)[number]["value"]

export type SocialAccount = {
  id: string
  platform: SocialPlatform
  handle: string
  url: string | null
  isActive: boolean
  notes: string | null
}

export type SocialMetric = {
  id: string
  accountId: string
  /** Calendar day, `YYYY-MM-DD`. */
  recordedAt: string
  followers: number
  reach: number | null
  engagement: number | null
  posts: number | null
  notes: string | null
}

export type ContentItem = {
  id: string
  accountId: string
  title: string
  brief: string | null
  format: ContentFormat
  status: ContentStatus
  /** ISO instant with offset, or null while unscheduled. */
  scheduledAt: string | null
  publishedUrl: string | null
  picEmail: string | null
  notes: string | null
  /** Links to the assets (design files, videos); the prototype has no upload. */
  mediaUrls: string[]
}

export const socialAccounts: SocialAccount[] = [
  { id: "acc-ig", platform: "instagram", handle: "@sentra.admin.demo", url: "https://instagram.example/sentra.admin.demo", isActive: true, notes: "Akun utama untuk edukasi dan testimoni." },
  { id: "acc-tt", platform: "tiktok", handle: "@sentra.admin.demo", url: "https://tiktok.example/@sentra.admin.demo", isActive: true, notes: "Fokus video pendek tips packing dan retur." },
  { id: "acc-th", platform: "threads", handle: "@sentra.admin.demo", url: "https://threads.example/@sentra.admin.demo", isActive: true, notes: null },
  { id: "acc-yt", platform: "youtube", handle: "Sentra Admin Demo", url: "https://youtube.example/@sentra-admin-demo", isActive: true, notes: "Tutorial panjang dan rekaman webinar." },
  { id: "acc-fb", platform: "facebook", handle: "Sentra Admin Demo", url: null, isActive: false, notes: "Belum aktif, menunggu keputusan tim." },
]

const metricDays = ["2026-11-05", "2026-11-12", "2026-11-19", "2026-11-26", "2026-12-03", "2026-12-10"]

function series(accountId: string, followers: number[], reach: (number | null)[], engagement: (number | null)[], posts: (number | null)[]): SocialMetric[] {
  return metricDays.map((day, i) => ({
    id: `${accountId}-m${i + 1}`,
    accountId,
    recordedAt: day,
    followers: followers[i],
    reach: reach[i],
    engagement: engagement[i],
    posts: posts[i],
    notes: i === 4 ? "Setelah kampanye akhir tahun mulai tayang." : null,
  }))
}

export const socialMetrics: SocialMetric[] = [
  ...series("acc-ig", [4820, 4915, 5040, 5122, 5310, 5476], [18400, 20100, 22650, 21800, 26400, 28900], [1210, 1360, 1495, 1402, 1880, 2105], [4, 5, 5, 4, 6, 6]),
  ...series("acc-tt", [7310, 7640, 8120, 8890, 9740, 10620], [64200, 71800, 96500, 118400, 142900, 160300], [5400, 6100, 8800, 11200, 13900, 15600], [5, 6, 7, 7, 8, 8]),
  ...series("acc-th", [920, 950, 1010, 1043, 1102, 1160], [3100, 3400, 3900, 3750, 4300, 4650], [210, 240, 310, 290, 355, 402], [8, 9, 9, 10, 10, 12]),
  ...series("acc-yt", [2150, 2190, 2240, 2301, 2388, 2470], [9800, 10400, 11250, 12100, 13700, 14250], [640, 700, 760, 810, 905, 960], [1, 2, 1, 2, 2, 2]),
]

export const contentItems: ContentItem[] = [
  // Instagram
  { id: "ct-001", accountId: "acc-ig", title: "5 tanda resi dobel yang sering terlewat saat packing", brief: "Hook: 'Resi dobel bikin rugi jutaan.' Poin: cek barcode, scan ulang, tandai paket, laporan harian, CTA coba gratis.", format: "carousel", status: "published", scheduledAt: "2026-12-08T19:00:00+07:00", publishedUrl: "https://instagram.example/p/demo001", picEmail: "sinta.maharani@sentra-admin.example", notes: null, mediaUrls: ["https://drive.example/folder/ig-resi-dobel"] },
  { id: "ct-002", accountId: "acc-ig", title: "Testimoni toko perlengkapan bayi: retur turun setelah scan video", brief: "Wawancara singkat 45 detik dengan pemilik toko (sudah izin).", format: "reel", status: "scheduled", scheduledAt: "2026-12-18T12:00:00+07:00", publishedUrl: null, picEmail: "rina.kartika@sentra-admin.example", notes: "Perlu subtitle.", mediaUrls: ["https://drive.example/folder/ig-testimoni"] },
  { id: "ct-003", accountId: "acc-ig", title: "Promo akhir tahun: perpanjang paket, bonus bulan tambahan", brief: "Visual hitam-amber, syarat dan ketentuan di caption.", format: "single-post", status: "scheduled", scheduledAt: "2026-12-22T09:00:00+07:00", publishedUrl: null, picEmail: "dimas.aryo@sentra-admin.example", notes: null, mediaUrls: [] },
  { id: "ct-004", accountId: "acc-ig", title: "Behind the scene gudang member: rapi, cepat, tanpa salah kirim", brief: "Kumpulkan foto dari 3 member.", format: "story", status: "draft", scheduledAt: "2026-12-24T10:00:00+07:00", publishedUrl: null, picEmail: "sinta.maharani@sentra-admin.example", notes: null, mediaUrls: [] },
  { id: "ct-005", accountId: "acc-ig", title: "Rekap tahun 2026: angka scan seluruh member", brief: "Infografis dari data internal, minta persetujuan sebelum tayang.", format: "carousel", status: "idea", scheduledAt: null, publishedUrl: null, picEmail: null, notes: "Tunggu data akhir Desember.", mediaUrls: [] },
  { id: "ct-006", accountId: "acc-ig", title: "Q&A: cara menyambungkan Marketplace A dalam 3 langkah", brief: null, format: "story", status: "published", scheduledAt: "2026-12-12T15:00:00+07:00", publishedUrl: "https://instagram.example/stories/demo006", picEmail: "bayu.pratama@sentra-admin.example", notes: null, mediaUrls: [] },
  // TikTok
  { id: "ct-007", accountId: "acc-tt", title: "Detik-detik scan resi retur: stok langsung balik", brief: "Rekam layar + suara. Durasi maksimal 30 detik.", format: "video", status: "published", scheduledAt: "2026-12-10T18:30:00+07:00", publishedUrl: "https://tiktok.example/@sentra.admin.demo/video/demo007", picEmail: "sinta.maharani@sentra-admin.example", notes: null, mediaUrls: ["https://drive.example/folder/tt-retur"] },
  { id: "ct-008", accountId: "acc-tt", title: "Kenapa gudang kecil pun butuh scanner? (jawaban jujur)", brief: "Gaya ngobrol, tanpa naskah ketat.", format: "video", status: "scheduled", scheduledAt: "2026-12-17T19:00:00+07:00", publishedUrl: null, picEmail: "bayu.pratama@sentra-admin.example", notes: null, mediaUrls: [] },
  { id: "ct-009", accountId: "acc-tt", title: "Tantangan packing 50 paket dalam 10 menit", brief: "Dua tim, pakai penghitung waktu di layar.", format: "video", status: "draft", scheduledAt: "2026-12-19T20:00:00+07:00", publishedUrl: null, picEmail: "dimas.aryo@sentra-admin.example", notes: "Butuh dua orang tambahan untuk syuting.", mediaUrls: [] },
  { id: "ct-010", accountId: "acc-tt", title: "Live tanya jawab: persiapan 12.12 untuk seller", brief: "Live 45 menit, bahas stok dan packing.", format: "live", status: "published", scheduledAt: "2026-12-11T20:00:00+07:00", publishedUrl: "https://tiktok.example/@sentra.admin.demo/live/demo010", picEmail: "rina.kartika@sentra-admin.example", notes: null, mediaUrls: [] },
  { id: "ct-011", accountId: "acc-tt", title: "3 kesalahan seller baru saat integrasi marketplace", brief: null, format: "video", status: "idea", scheduledAt: null, publishedUrl: null, picEmail: null, notes: null, mediaUrls: [] },
  { id: "ct-012", accountId: "acc-tt", title: "Unboxing alat scanner terbaru", brief: "Dibatalkan: stok alat belum datang.", format: "video", status: "cancelled", scheduledAt: "2026-12-14T19:00:00+07:00", publishedUrl: null, picEmail: "bayu.pratama@sentra-admin.example", notes: "Jadwalkan ulang Januari.", mediaUrls: [] },
  // Threads
  { id: "ct-013", accountId: "acc-th", title: "Utas: 7 hal yang saya pelajari dari 100 gudang seller", brief: "Utas 7 bagian, tiap bagian satu pelajaran.", format: "thread", status: "scheduled", scheduledAt: "2026-12-18T08:00:00+07:00", publishedUrl: null, picEmail: "rina.kartika@sentra-admin.example", notes: null, mediaUrls: [] },
  { id: "ct-014", accountId: "acc-th", title: "Poll: paling sering salah kirim karena apa?", brief: null, format: "single-post", status: "published", scheduledAt: "2026-12-09T12:00:00+07:00", publishedUrl: "https://threads.example/@sentra.admin.demo/post/demo014", picEmail: "sinta.maharani@sentra-admin.example", notes: null, mediaUrls: [] },
  { id: "ct-015", accountId: "acc-th", title: "Catatan akhir tahun untuk seller online", brief: "Refleksi singkat, tanpa jualan.", format: "thread", status: "idea", scheduledAt: null, publishedUrl: null, picEmail: null, notes: null, mediaUrls: [] },
  // YouTube
  { id: "ct-016", accountId: "acc-yt", title: "Tutorial lengkap: dari daftar trial sampai scan pertama", brief: "Durasi 8-10 menit, ada bab di deskripsi.", format: "video", status: "scheduled", scheduledAt: "2026-12-20T10:00:00+07:00", publishedUrl: null, picEmail: "dimas.aryo@sentra-admin.example", notes: null, mediaUrls: ["https://drive.example/folder/yt-tutorial"] },
  { id: "ct-017", accountId: "acc-yt", title: "Rekaman webinar: mengurangi retur dengan bukti video", brief: null, format: "video", status: "published", scheduledAt: "2026-12-05T16:00:00+07:00", publishedUrl: "https://youtube.example/watch?v=demo017", picEmail: "rina.kartika@sentra-admin.example", notes: null, mediaUrls: [] },
  { id: "ct-018", accountId: "acc-yt", title: "Review fitur laporan harian untuk pemilik toko", brief: "Draft naskah sudah ada, belum rekaman.", format: "video", status: "draft", scheduledAt: "2026-12-29T10:00:00+07:00", publishedUrl: null, picEmail: "bayu.pratama@sentra-admin.example", notes: null, mediaUrls: [] },
  // Facebook (account inactive)
  { id: "ct-019", accountId: "acc-fb", title: "Arsip: ringkasan fitur untuk grup komunitas seller", brief: null, format: "single-post", status: "idea", scheduledAt: null, publishedUrl: null, picEmail: null, notes: null, mediaUrls: [] },
]

// ─── Affiliate ───────────────────────────────────────────────────────────────

/** Display order of the status tabs. */
export const AFFILIATE_STATUSES = [
  { value: "contacted", label: "Dihubungi" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
  { value: "not-interested", label: "Tidak tertarik" },
] as const

export type AffiliateStatus = (typeof AFFILIATE_STATUSES)[number]["value"]

/** Affiliates with these statuses may not have members linked. */
export const AFFILIATE_NO_MEMBER_STATUSES: readonly AffiliateStatus[] = ["contacted", "not-interested"]

export const AFFILIATE_MEMBER_STATUSES = [
  { value: "trial", label: "Trial" },
  { value: "active", label: "Aktif" },
  { value: "expired", label: "Expired" },
] as const

export type AffiliateMemberStatus = (typeof AFFILIATE_MEMBER_STATUSES)[number]["value"]

export type AffiliateMember = {
  id: string
  name: string
  email: string
  status: AffiliateMemberStatus
  /** Calendar day the member was linked, `YYYY-MM-DD`. */
  linkedAt: string
}

export type Affiliate = {
  id: string
  name: string
  phone: string | null
  email: string | null
  socialHandle: string | null
  referralCode: string
  status: AffiliateStatus
  /** Calendar day the affiliate became active, `YYYY-MM-DD`, or null. */
  joinedAt: string | null
  notes: string | null
  members: AffiliateMember[]
}

/** Base of the generated referral link. Reserved domain, the real one is never written here. */
export const REFERRAL_BASE = "https://sentra-admin.example/?ref="

const m = (id: string, name: string, email: string, status: AffiliateMemberStatus, linkedAt: string): AffiliateMember => ({ id, name, email, status, linkedAt })

export const affiliates: Affiliate[] = [
  { id: "af-01", name: "Nadia Safitri", phone: "0812-0000-4411", email: "nadia.safitri@mail-promo.example", socialHandle: "@nadia.seller.demo", referralCode: "NADIA-HEMAT10", status: "active", joinedAt: "2026-08-14", notes: "Konten tips packing, audiens seller pemula.", members: [m("m1", "Toko Bunga Mekar", "bunga.mekar@mail-toko.example", "active", "2026-09-02"), m("m2", "Kedai Sinar Baru", "sinar.baru@mail-toko.example", "active", "2026-09-19"), m("m3", "Lapak Kencana", "lapak.kencana@mail-toko.example", "trial", "2026-12-11"), m("m4", "Butik Pelangi", "butik.pelangi@mail-toko.example", "expired", "2026-09-27")] },
  { id: "af-02", name: "Rizky Ananta", phone: "0813-0000-2290", email: null, socialHandle: "@rizky.dropship.demo", referralCode: "RIZKY-DROP", status: "active", joinedAt: "2026-09-03", notes: "Komunitas dropshipper, aktif membagikan di grup.", members: [m("m5", "Gudang Maju Jaya", "maju.jaya@mail-toko.example", "active", "2026-10-05"), m("m6", "Warung Segar Sehat", "segar.sehat@mail-toko.example", "trial", "2026-12-14")] },
  { id: "af-03", name: "Komunitas Seller Nusantara", phone: null, email: "admin@seller-nusantara.example", socialHandle: null, referralCode: "NUSANTARA", status: "active", joinedAt: "2026-07-21", notes: "Grup 2.400 anggota, promosi lewat webinar bulanan.", members: [m("m7", "Toko Mitra Tani", "mitra.tani@mail-toko.example", "active", "2026-08-12"), m("m8", "Rumah Anugerah", "anugerah@mail-toko.example", "active", "2026-08-30"), m("m9", "Depot Harapan Kita", "harapan.kita@mail-toko.example", "active", "2026-10-17"), m("m10", "Toko Cahaya Utama", "cahaya.utama@mail-toko.example", "expired", "2026-08-30"), m("m11", "Griya Lestari", "griya.lestari@mail-toko.example", "trial", "2026-12-09")] },
  { id: "af-04", name: "Dewi Anggraini", phone: "0857-0000-7712", email: "dewi.anggraini@mail-promo.example", socialHandle: "@dewi.packing.demo", referralCode: "DEWI-PACK", status: "contacted", joinedAt: null, notes: "Minta waktu untuk mencoba trial dulu.", members: [] },
  { id: "af-05", name: "Fajar Hidayat", phone: "0821-0000-5038", email: null, socialHandle: "@fajar.gudang.demo", referralCode: "FAJAR50", status: "contacted", joinedAt: null, notes: null, members: [] },
  { id: "af-06", name: "Maya Puspita", phone: "0878-0000-9821", email: "maya.puspita@mail-promo.example", socialHandle: "@maya.ecom.demo", referralCode: "MAYA-ECOM", status: "inactive", joinedAt: "2026-05-09", notes: "Berhenti membagikan sejak September.", members: [m("m12", "Butik Duta Mode", "duta.mode@mail-toko.example", "expired", "2026-06-02")] },
  { id: "af-07", name: "Agus Setiawan", phone: "0811-0000-3604", email: null, socialHandle: null, referralCode: "AGUS-GUDANG", status: "inactive", joinedAt: "2026-04-18", notes: null, members: [] },
  { id: "af-08", name: "Citra Lestari", phone: null, email: "citra.lestari@mail-promo.example", socialHandle: "@citra.review.demo", referralCode: "CITRA-REVIEW", status: "not-interested", joinedAt: null, notes: "Tidak tertarik karena sudah punya program serupa.", members: [] },
  { id: "af-09", name: "Hendra Wijaya", phone: "0895-0000-1176", email: "hendra.wijaya@mail-promo.example", socialHandle: "@hendra.ops.demo", referralCode: "HENDRA-OPS", status: "active", joinedAt: "2026-10-26", notes: "Mantan kepala gudang, membagikan lewat video tutorial.", members: [m("m13", "Pusat Gemilang", "gemilang@mail-toko.example", "active", "2026-11-09"), m("m14", "Toko Hijau Daun", "hijau.daun@mail-toko.example", "trial", "2026-12-15")] },
  { id: "af-10", name: "Putri Ramadhani", phone: "0852-0000-8043", email: null, socialHandle: "@putri.thrift.demo", referralCode: "PUTRI-THRIFT", status: "contacted", joinedAt: null, notes: "Sudah dikirimi materi, menunggu jawaban.", members: [] },
  { id: "af-11", name: "Yoga Prakoso", phone: "0813-0000-6659", email: "yoga.prakoso@mail-promo.example", socialHandle: null, referralCode: "YOGA-SELLER", status: "active", joinedAt: "2026-11-02", notes: null, members: [m("m15", "Kedai Rasa Nusantara", "rasa.nusantara@mail-toko.example", "trial", "2026-12-04")] },
]

// ─── Partner ─────────────────────────────────────────────────────────────────

export const PARTNER_TYPES = [
  { value: "influencer", label: "Influencer" },
  { value: "community", label: "Komunitas" },
  { value: "business", label: "Bisnis" },
  { value: "media", label: "Media" },
  { value: "other", label: "Lainnya" },
] as const

export type PartnerType = (typeof PARTNER_TYPES)[number]["value"]

export const PARTNER_COOPERATIONS = [
  { value: "endorse", label: "Endorse" },
  { value: "joint-venture", label: "Joint venture" },
  { value: "revenue-share", label: "Revenue share" },
  { value: "barter", label: "Barter" },
  { value: "other", label: "Lainnya" },
] as const

export type PartnerCooperation = (typeof PARTNER_COOPERATIONS)[number]["value"]

/** Pipeline order; "Ditolak" last because it can happen at any stage. */
export const PARTNER_STATUSES = [
  { value: "prospect", label: "Prospek" },
  { value: "contacted", label: "Dihubungi" },
  { value: "negotiation", label: "Negosiasi" },
  { value: "deal", label: "Deal" },
  { value: "done", label: "Selesai" },
  { value: "rejected", label: "Ditolak" },
] as const

export type PartnerStatus = (typeof PARTNER_STATUSES)[number]["value"]

/** Suggested platforms for the picker; the field itself is free text. */
export const PARTNER_PLATFORMS = ["Instagram", "TikTok", "YouTube", "Facebook", "Threads", "X", "Website", "Lainnya"] as const

export type Partner = {
  id: string
  name: string
  type: PartnerType
  platform: string | null
  handle: string | null
  followers: number | null
  niche: string | null
  phone: string | null
  email: string | null
  cooperation: PartnerCooperation
  status: PartnerStatus
  /** Rupiah. */
  contractValue: number | null
  /** Calendar days, `YYYY-MM-DD`. */
  contractStart: string | null
  contractEnd: string | null
  picEmail: string | null
  notes: string | null
}

export const partners: Partner[] = [
  { id: "pt-01", name: "Ayu Wardhani", type: "influencer", platform: "Instagram", handle: "@ayu.wardhani.demo", followers: 182000, niche: "Bisnis online & UMKM", phone: "0812-0000-9101", email: "ayu.wardhani@mail-promo.example", cooperation: "endorse", status: "deal", contractValue: 15000000, contractStart: "2026-12-01", contractEnd: "2027-01-31", picEmail: "rina.kartika@sentra-admin.example", notes: "3 reel dan 6 story selama kontrak." },
  { id: "pt-02", name: "Komunitas Reseller Jabar", type: "community", platform: "Facebook", handle: "Reseller Jabar Demo", followers: 46000, niche: "Reseller & dropship", phone: null, email: "kontak@reseller-jabar.example", cooperation: "revenue-share", status: "negotiation", contractValue: null, contractStart: null, contractEnd: null, picEmail: "bayu.pratama@sentra-admin.example", notes: "Minta bagi hasil 15% dari langganan baru." },
  { id: "pt-03", name: "Bagus Santoso", type: "influencer", platform: "TikTok", handle: "@bagus.gudang.demo", followers: 310000, niche: "Tips gudang & logistik", phone: "0813-0000-4402", email: null, cooperation: "endorse", status: "contacted", contractValue: null, contractStart: null, contractEnd: null, picEmail: "sinta.maharani@sentra-admin.example", notes: null },
  { id: "pt-04", name: "Majalah Dagang Digital", type: "media", platform: "Website", handle: null, followers: 95000, niche: "Berita e-commerce", phone: null, email: "redaksi@dagang-digital.example", cooperation: "barter", status: "done", contractValue: 0, contractStart: "2026-09-01", contractEnd: "2026-10-31", picEmail: "rina.kartika@sentra-admin.example", notes: "Advertorial dua artikel, ditukar akses paket Pro setahun." },
  { id: "pt-05", name: "PT Kemas Nusantara", type: "business", platform: null, handle: null, followers: null, niche: "Penyedia bahan packing", phone: "021-0000-5520", email: "kerjasama@kemas-nusantara.example", cooperation: "joint-venture", status: "negotiation", contractValue: 40000000, contractStart: "2027-01-15", contractEnd: "2027-12-31", picEmail: "dimas.aryo@sentra-admin.example", notes: "Paket bundling lakban dan langganan Sentra." },
  { id: "pt-06", name: "Lina Marlina", type: "influencer", platform: "YouTube", handle: "Lina Marlina Demo", followers: 74000, niche: "Review alat bisnis", phone: "0857-0000-3318", email: "lina.marlina@mail-promo.example", cooperation: "endorse", status: "prospect", contractValue: null, contractStart: null, contractEnd: null, picEmail: null, notes: "Calon kuat, belum dihubungi." },
  { id: "pt-07", name: "Asosiasi Pelaku UMKM Digital", type: "community", platform: "Website", handle: null, followers: 12000, niche: "Pelatihan UMKM", phone: null, email: "info@umkm-digital.example", cooperation: "other", status: "deal", contractValue: 8000000, contractStart: "2026-11-15", contractEnd: "2027-02-15", picEmail: "bayu.pratama@sentra-admin.example", notes: "Sponsor tiga sesi pelatihan." },
  { id: "pt-08", name: "Reza Aditya", type: "influencer", platform: "Instagram", handle: "@reza.ecom.demo", followers: 58000, niche: "E-commerce", phone: null, email: null, cooperation: "endorse", status: "rejected", contractValue: null, contractStart: null, contractEnd: null, picEmail: "sinta.maharani@sentra-admin.example", notes: "Menolak: tarif di luar anggaran." },
  { id: "pt-09", name: "Kurir Cepat Lestari", type: "business", platform: null, handle: null, followers: null, niche: "Jasa pengiriman", phone: "021-0000-7741", email: "bd@kurir-cepat.example", cooperation: "revenue-share", status: "prospect", contractValue: null, contractStart: null, contractEnd: null, picEmail: "dimas.aryo@sentra-admin.example", notes: null },
  { id: "pt-10", name: "Podcast Jualan Santai", type: "media", platform: "YouTube", handle: "Jualan Santai Demo", followers: 33000, niche: "Podcast seller", phone: null, email: "halo@jualan-santai.example", cooperation: "endorse", status: "contacted", contractValue: null, contractStart: null, contractEnd: null, picEmail: "rina.kartika@sentra-admin.example", notes: "Menawarkan 2 episode sponsor." },
]

/** Members that can still be linked to an affiliate (the "Tautkan member" search). Invented. */
export const linkableMembers: { id: string; name: string; email: string; status: AffiliateMemberStatus }[] = [
  { id: "lm1", name: "Toko Fajar Digital", email: "fajar.digital@mail-toko.example", status: "trial" },
  { id: "lm2", name: "Gudang Graha Elektronik", email: "graha.elektronik@mail-toko.example", status: "active" },
  { id: "lm3", name: "Butik Oasis Fashion", email: "oasis.fashion@mail-toko.example", status: "active" },
  { id: "lm4", name: "Kedai Langit Biru", email: "langit.biru@mail-toko.example", status: "trial" },
  { id: "lm5", name: "Rumah Nirwana", email: "nirwana@mail-toko.example", status: "expired" },
  { id: "lm6", name: "Pusat Kreasi Anak", email: "kreasi.anak@mail-toko.example", status: "active" },
  { id: "lm7", name: "Toko Indah Kosmetik", email: "indah.kosmetik@mail-toko.example", status: "trial" },
]
