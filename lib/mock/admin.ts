/** The signed-in admin shown in the user menu. Invented person. */
export type AdminUser = {
  name: string
  email: string
  role: string
}

export const currentAdmin: AdminUser = {
  name: "Rina Kartika",
  email: "rina.kartika@sentra-admin.example",
  role: "Admin Operasional",
}
