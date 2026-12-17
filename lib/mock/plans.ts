/** Mock subscription plans for /plans. All prices and limits are invented. */

export type LegacyPlan = {
  id: number
  name: string
  description: string | null
  /** Rupiah per period; null when the price is not set. */
  price: number | null
  isActive: boolean
}

export type CurrentPlan = {
  id: number
  name: string
  price: number | null
  durationMonths: number
  /** Orders per month; null = unlimited. */
  orderLimit: number | null
  shopLimit: number | null
  userLimit: number | null
  /** Feature keys that are switched on (every plan has the same features). */
  features: string[]
  /** ISO date after which the plan can no longer be sold. */
  expiredAt: string
  isActive: boolean
}

export const PLAN_FEATURES = [
  { key: "scan", label: "Scan resi" },
  { key: "packing", label: "Packing" },
  { key: "retur", label: "Retur dan cancel" },
  { key: "laporan", label: "Laporan" },
  { key: "integrasi", label: "Integrasi Toko" },
  { key: "monitoring", label: "Monitoring Scan" },
] as const

const ALL = PLAN_FEATURES.map((f) => f.key) as string[]

export const legacyPlans: LegacyPlan[] = [
  { id: 1, name: "Basic", description: "Untuk seller dengan satu toko dan volume kecil.", price: 99000, isActive: true },
  { id: 2, name: "Standar", description: "Volume menengah, dua toko.", price: 199000, isActive: true },
  { id: 3, name: "Pro", description: "Volume besar dengan beberapa pengguna gudang.", price: 349000, isActive: true },
  { id: 4, name: "Premium", description: "Semua fitur, batas lebih longgar.", price: 599000, isActive: true },
  { id: 5, name: "Enterprise", description: "Kontrak khusus untuk gudang besar.", price: null, isActive: false },
  { id: 6, name: "Internal", description: null, price: null, isActive: false },
]

export const currentPlans: CurrentPlan[] = [
  { id: 1, name: "Basic", price: 129000, durationMonths: 1, orderLimit: 1000, shopLimit: 1, userLimit: 2, features: ALL, expiredAt: "2027-12-31", isActive: true },
  { id: 2, name: "Standar", price: 249000, durationMonths: 1, orderLimit: 3000, shopLimit: 3, userLimit: 5, features: ALL, expiredAt: "2027-12-31", isActive: true },
  { id: 3, name: "Pro", price: 449000, durationMonths: 3, orderLimit: 10000, shopLimit: 5, userLimit: 10, features: ALL, expiredAt: "2027-12-31", isActive: true },
  { id: 4, name: "Premium", price: 799000, durationMonths: 6, orderLimit: 30000, shopLimit: 10, userLimit: 20, features: ALL, expiredAt: "2027-12-31", isActive: true },
  { id: 5, name: "Enterprise", price: 1499000, durationMonths: 12, orderLimit: null, shopLimit: null, userLimit: 50, features: ALL, expiredAt: "2028-06-30", isActive: true },
  { id: 6, name: "Basic Promo Akhir Tahun", price: 99000, durationMonths: 1, orderLimit: 1000, shopLimit: 1, userLimit: 2, features: ALL, expiredAt: "2026-11-30", isActive: false },
  { id: 7, name: "Internal", price: null, durationMonths: 12, orderLimit: null, shopLimit: null, userLimit: null, features: ALL, expiredAt: "2030-12-31", isActive: false },
]
