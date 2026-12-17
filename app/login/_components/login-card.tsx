import Link from "next/link"
import { RiGoogleFill, RiInformationLine } from "@remixicon/react"

import { APP_NAME, BrandMark } from "@/components/layout/brand"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** Login screen, outside the admin shell. Prototype: the button just opens the dashboard, nothing is checked. */
export function LoginCard() {
  return (
    <main className="relative flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-sm">
        <CardContent className="flex flex-col gap-6 p-6 sm:p-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <BrandMark className="size-12 rounded-xl [&_svg]:size-6" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Halo, Admin!</h1>
              <p className="mt-1 text-sm text-muted-foreground">Masuk ke {APP_NAME}</p>
            </div>
          </div>

          <Link href="/dashboard" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 w-full gap-3 rounded-full")}>
            <RiGoogleFill />
            Masuk dengan Google
          </Link>

          <div className="flex items-start gap-2 rounded-lg border bg-muted/50 p-3 text-xs text-muted-foreground">
            <RiInformationLine className="mt-0.5 size-4 shrink-0" />
            <p>
              Hanya akun Google yang terdaftar sebagai admin yang bisa masuk. Akun lain akan ditolak dan dikembalikan ke halaman ini.
            </p>
          </div>

          <p className="text-center text-xs text-muted-foreground">Prototipe: tidak ada autentikasi sungguhan.</p>
        </CardContent>
      </Card>
    </main>
  )
}
