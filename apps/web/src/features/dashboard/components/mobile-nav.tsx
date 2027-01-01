"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu as MenuIcon } from "lucide-react"
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu"
import { isActivePath, MOBILE_TAB_COUNT, PRIMARY_NAV, UTILITY_NAV } from "../nav-items"

const TAB_CLASS =
  "flex flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-muted-foreground text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=page]:font-semibold aria-[current=page]:text-foreground data-popup-open:text-foreground"

export function MobileNav({ admin }: { admin: boolean }) {
  return <MobileNavTabs admin={admin} pathname={usePathname()} />
}

/** Tab bar ponsel dan tablet: empat tujuan utama, sisanya di menu. Tanpa penanda aktif selama kerangka dimuat. */
export function MobileNavTabs({ admin, pathname }: { admin: boolean; pathname: string | null }) {
  const isActive = (href: string) => pathname !== null && isActivePath(pathname, href)
  const more = [...PRIMARY_NAV.slice(MOBILE_TAB_COUNT), ...UTILITY_NAV.filter((item) => admin || !item.adminOnly)]
  return (
    <nav aria-label="Utama" className="fixed inset-x-0 bottom-0 z-30 flex h-16 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
      {PRIMARY_NAV.slice(0, MOBILE_TAB_COUNT).map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={TAB_CLASS}>
          <Icon className="size-5 in-aria-[current=page]:text-primary-ink" aria-hidden="true" />
          {label}
        </Link>
      ))}
      <Menu>
        <MenuTrigger aria-current={more.some((item) => isActive(item.href)) ? "page" : undefined} className={TAB_CLASS}>
          <MenuIcon className="size-5 in-aria-[current=page]:text-primary-ink" aria-hidden="true" />
          Lainnya
        </MenuTrigger>
        <MenuPopup align="end" side="top">
          {more.map(({ href, label, icon: Icon }) => (
            <MenuItem key={href} render={<Link href={href} />}>
              <Icon aria-hidden="true" />
              {label}
            </MenuItem>
          ))}
        </MenuPopup>
      </Menu>
    </nav>
  )
}
