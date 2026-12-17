/** Mock data for Integrasi Toko. Invented members and shops; dates are written against MOCK_NOW (17 Des 2026). */

export type IntegrationStatus = "expired" | "expiring" | "sync-stalled"
export type MarketplaceKey = "A" | "B" | "C" | "D" | "E"
export type MemberStatus = "active" | "inactive" | "expired"

export const INTEGRATION_STATUS_LABEL: Record<IntegrationStatus, string> = {
  expired: "Expired",
  expiring: "Akan expired",
  "sync-stalled": "Sinkron macet",
}

export const MARKETPLACES: { key: MarketplaceKey; label: string }[] = [
  { key: "A", label: "Marketplace A" },
  { key: "B", label: "Marketplace B" },
  { key: "C", label: "Marketplace C" },
  { key: "D", label: "Marketplace D" },
  { key: "E", label: "Marketplace E" },
]

/** Thresholds quoted in the page description. */
export const EXPIRING_DAYS = 7
export const SYNC_STALLED_DAYS = 3

export type ShopIntegration = {
  id: string
  memberName: string
  shopName: string
  externalShopId: string
  marketplace: MarketplaceKey
  status: IntegrationStatus
  /** ISO date (WIB calendar day) the token expires. */
  expiresAt: string
  /** ISO instant of the last order sync, or null when it never synced. */
  lastSyncAt: string | null
  planName: string
  memberStatus: MemberStatus
}

export const shopIntegrations: ShopIntegration[] = [
  { id: "si-01", memberName: "Budi Santoso", shopName: "Toko Sinar Jaya", externalShopId: "7710045", marketplace: "A", status: "expired", expiresAt: "2026-12-10", lastSyncAt: "2026-12-10T06:12:00+07:00", planName: "Pro", memberStatus: "active" },
  { id: "si-02", memberName: "Citra Maharani", shopName: "Maharani Fashion", externalShopId: "8821930", marketplace: "B", status: "expired", expiresAt: "2026-12-14", lastSyncAt: "2026-12-14T21:40:00+07:00", planName: "Standar", memberStatus: "active" },
  { id: "si-03", memberName: "Doni Wijaya", shopName: "Wijaya Gadget", externalShopId: "5530172", marketplace: "A", status: "expired", expiresAt: "2026-12-17", lastSyncAt: "2026-12-17T03:05:00+07:00", planName: "Premium", memberStatus: "active" },
  { id: "si-04", memberName: "Eka Putri Lestari", shopName: "Eka Beauty Corner", externalShopId: "9904418", marketplace: "C", status: "expired", expiresAt: "2026-11-29", lastSyncAt: "2026-11-29T10:20:00+07:00", planName: "Basic", memberStatus: "inactive" },
  { id: "si-05", memberName: "Fajar Ramadhan", shopName: "Fajar Sport Store", externalShopId: "3302871", marketplace: "D", status: "expired", expiresAt: "2026-12-05", lastSyncAt: null, planName: "Standar", memberStatus: "expired" },
  { id: "si-06", memberName: "Gita Anjani", shopName: "Gita Home Living", externalShopId: "6618204", marketplace: "A", status: "expiring", expiresAt: "2026-12-18", lastSyncAt: "2026-12-17T08:50:00+07:00", planName: "Pro", memberStatus: "active" },
  { id: "si-07", memberName: "Hendra Gunawan", shopName: "Gunawan Elektronik", externalShopId: "4471093", marketplace: "B", status: "expiring", expiresAt: "2026-12-20", lastSyncAt: "2026-12-17T09:15:00+07:00", planName: "Premium", memberStatus: "active" },
  { id: "si-08", memberName: "Intan Permata", shopName: "Permata Snack", externalShopId: "1187620", marketplace: "E", status: "expiring", expiresAt: "2026-12-22", lastSyncAt: "2026-12-16T18:30:00+07:00", planName: "Basic", memberStatus: "active" },
  { id: "si-09", memberName: "Joko Prabowo", shopName: "Prabowo Otomotif", externalShopId: "2290561", marketplace: "A", status: "expiring", expiresAt: "2026-12-23", lastSyncAt: "2026-12-17T07:45:00+07:00", planName: "Standar", memberStatus: "inactive" },
  { id: "si-10", memberName: "Kartika Sari", shopName: "Kartika Craft", externalShopId: "7745218", marketplace: "C", status: "expiring", expiresAt: "2026-12-24", lastSyncAt: "2026-12-17T05:10:00+07:00", planName: "Pro", memberStatus: "active" },
  { id: "si-11", memberName: "Lukman Hakim", shopName: "Hakim Perabot", externalShopId: "8036641", marketplace: "B", status: "sync-stalled", expiresAt: "2027-02-14", lastSyncAt: "2026-12-12T11:00:00+07:00", planName: "Premium", memberStatus: "active" },
  { id: "si-12", memberName: "Mawar Indah", shopName: "Mawar Florist", externalShopId: "5512903", marketplace: "A", status: "sync-stalled", expiresAt: "2027-01-30", lastSyncAt: "2026-12-13T14:25:00+07:00", planName: "Standar", memberStatus: "active" },
  { id: "si-13", memberName: "Nanda Kusuma", shopName: "Kusuma Mart", externalShopId: "9120354", marketplace: "D", status: "sync-stalled", expiresAt: "2027-03-02", lastSyncAt: "2026-12-09T09:00:00+07:00", planName: "Pro", memberStatus: "active" },
  { id: "si-14", memberName: "Oki Setiawan", shopName: "Setiawan Gaming", externalShopId: "3348870", marketplace: "A", status: "sync-stalled", expiresAt: "2027-01-12", lastSyncAt: null, planName: "Basic", memberStatus: "inactive" },
  { id: "si-15", memberName: "Putri Ayu Lestari", shopName: "Ayu Baby Shop", externalShopId: "6681027", marketplace: "E", status: "sync-stalled", expiresAt: "2027-02-01", lastSyncAt: "2026-12-11T20:15:00+07:00", planName: "Standar", memberStatus: "active" },
  { id: "si-16", memberName: "Rudi Hartanto", shopName: "Hartanto Tools", externalShopId: "4403918", marketplace: "C", status: "sync-stalled", expiresAt: "2027-01-21", lastSyncAt: "2026-12-08T16:40:00+07:00", planName: "Premium", memberStatus: "active" },
  { id: "si-17", memberName: "Sinta Dewi", shopName: "Dewi Kosmetik", externalShopId: "7251186", marketplace: "B", status: "expired", expiresAt: "2026-12-12", lastSyncAt: "2026-12-12T12:00:00+07:00", planName: "Pro", memberStatus: "active" },
]
