/** Mock courier groups for the Kurir screens (all invented names and codes). */

export type CourierMarketplace = "manual" | "marketplaceA" | "marketplaceB" | "marketplaceC" | "marketplaceD" | "marketplaceE"

export const COURIER_MARKETPLACES: { key: CourierMarketplace; label: string }[] = [
  { key: "manual", label: "Manual" },
  { key: "marketplaceA", label: "Marketplace A" },
  { key: "marketplaceB", label: "Marketplace B" },
  { key: "marketplaceC", label: "Marketplace C" },
  { key: "marketplaceD", label: "Marketplace D" },
  { key: "marketplaceE", label: "Marketplace E" },
]

export type CourierCode = { id: string; code: string; marketplace: CourierMarketplace }

export type CourierGroup = {
  id: string
  name: string
  /** File name of the uploaded logo, or `null` (the list then shows initials). */
  logo: string | null
  codes: CourierCode[]
}

let seq = 0
const c = (code: string, marketplace: CourierMarketplace): CourierCode => ({ id: `code-${++seq}`, code, marketplace })

export const courierGroups: CourierGroup[] = [
  {
    id: "cur-001",
    name: "Kilat Nusantara",
    logo: "kilat-nusantara.png",
    codes: [c("KILAT", "manual"), c("KILAT-REG", "marketplaceA"), c("KILAT-EXP", "marketplaceA"), c("KN", "marketplaceB")],
  },
  {
    id: "cur-002",
    name: "Garuda Ekspres",
    logo: "garuda-ekspres.png",
    codes: [c("GARUDA", "manual"), c("GRD-STD", "marketplaceA"), c("GRD", "marketplaceC")],
  },
  {
    id: "cur-003",
    name: "Sigap Kirim",
    logo: null,
    codes: [c("SIGAP", "manual"), c("SGP-HEMAT", "marketplaceB"), c("SGP", "marketplaceD")],
  },
  {
    id: "cur-004",
    name: "Lintas Bahari",
    logo: "lintas-bahari.png",
    codes: [c("LINTAS", "manual"), c("LTB-CARGO", "marketplaceA")],
  },
  {
    id: "cur-005",
    name: "Cepat Tiba",
    logo: null,
    codes: [c("CEPATTIBA", "manual"), c("CPT-SAMEDAY", "marketplaceC"), c("CPT-SAMEDAY", "marketplaceE")],
  },
  {
    id: "cur-006",
    name: "Rajawali Logistik",
    logo: "rajawali-logistik.png",
    codes: [c("RAJAWALI", "manual"), c("RJW-REG", "marketplaceA"), c("RJW-ECO", "marketplaceB")],
  },
  {
    id: "cur-007",
    name: "Mitra Antar",
    logo: null,
    codes: [c("MITRA", "manual"), c("MTR-INSTAN", "marketplaceD")],
  },
  {
    id: "cur-008",
    name: "Samudra Kargo",
    logo: "samudra-kargo.png",
    codes: [c("SAMUDRA", "manual"), c("SMD-KARGO", "marketplaceA"), c("SMD", "marketplaceE")],
  },
  {
    id: "cur-009",
    name: "Bintang Paket",
    logo: null,
    codes: [c("BINTANG", "manual"), c("BTG-REG", "marketplaceC")],
  },
]

export function findCourierGroup(id: string | null | undefined): CourierGroup {
  return courierGroups.find((g) => g.id === id) ?? courierGroups[0]
}

/** "KILAT-REG (Marketplace A)", or just the code for manual codes. */
export function courierCodeLabel(code: CourierCode): string {
  if (code.marketplace === "manual") return code.code
  const label = COURIER_MARKETPLACES.find((m) => m.key === code.marketplace)?.label
  return `${code.code} (${label})`
}
