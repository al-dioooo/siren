"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { isActivePath, PRIMARY_NAV } from "../nav-items"

export function PrimaryNav() {
  return <PrimaryNavLinks pathname={usePathname()} />
}

/** Tautan tanpa penanda aktif dipakai sebagai fallback: pathname belum diketahui saat prerender route [id]. */
export function PrimaryNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Utama" data-tour="nav" className="hidden items-center gap-0.5 lg:flex">
      {PRIMARY_NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname !== null && isActivePath(pathname, href) ? "page" : undefined}
          className="flex items-center gap-2 whitespace-nowrap rounded-md px-2.5 py-1.5 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-secondary aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
        >
          {/* Di bawah 1440px ikon membuat bar atas sesak; labelnya sudah cukup. */}
          <Icon className="hidden size-4 in-aria-[current=page]:text-primary-ink min-[90rem]:block" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  )
}
