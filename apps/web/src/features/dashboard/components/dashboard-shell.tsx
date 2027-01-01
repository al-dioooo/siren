import Link from "next/link"
import { Suspense, type ReactNode } from "react"
import { Logo } from "@/components/shared"
import { MobileNav, MobileNavTabs } from "./mobile-nav"
import { PrimaryNav, PrimaryNavLinks } from "./primary-nav"

/** Bingkai dashboard: bar atas, konten, dan tab bar ponsel. */
export function DashboardShell({
  admin,
  actions,
  userMenu,
  loading = false,
  children,
}: {
  admin: boolean
  actions?: ReactNode
  userMenu?: ReactNode
  /**
   * Kerangka sebelum sesi diketahui. Tidak boleh memuat Suspense: bila kerangka prerender melewati 12,8 KB,
   * React mengirim batas di dalamnya secara terpisah dan id-nya bentrok dengan isi yang menyusul (error 419).
   * Karena itu navigasinya tanpa penanda halaman aktif.
   */
  loading?: boolean
  children: ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col">
      <a href="#konten" className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Langsung ke konten
      </a>
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-4 border-b bg-background px-4 md:px-5">
        <Link href="/dashboard" className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </Link>
        {loading ? (
          <PrimaryNavLinks pathname={null} />
        ) : (
          <Suspense fallback={<PrimaryNavLinks pathname={null} />}>
            <PrimaryNav />
          </Suspense>
        )}
        <div className="ml-auto flex items-center gap-2">
          {actions}
          {userMenu}
        </div>
      </header>
      <main id="konten" className="flex flex-1 flex-col pb-16 lg:pb-0">{children}</main>
      {loading ? (
        <MobileNavTabs admin={admin} pathname={null} />
      ) : (
        <Suspense>
          <MobileNav admin={admin} />
        </Suspense>
      )}
    </div>
  )
}
