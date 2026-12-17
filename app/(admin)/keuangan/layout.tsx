import { Toaster } from "@/components/ui/sonner"

/** Keuangan group layout: mounts the toast area used by the prototype's "saved" confirmations. */
export default function KeuanganLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster position="top-center" />
    </>
  )
}
