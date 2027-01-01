import { Bell, Briefcase, ChartColumn, Map, RadioTower, ScrollText, Settings, Ship, TerminalSquare, type LucideIcon } from "lucide-react"

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  adminOnly?: true
}

export const PRIMARY_NAV: NavItem[] = [
  { href: "/dashboard", label: "Command", icon: Map },
  { href: "/dashboard/alerts", label: "Alerts", icon: Bell },
  { href: "/dashboard/cases", label: "Cases", icon: Briefcase },
  { href: "/dashboard/vessels", label: "Vessels", icon: Ship },
  { href: "/dashboard/dark-vessels", label: "Dark Vessels", icon: RadioTower },
  { href: "/dashboard/analytics", label: "Analytics", icon: ChartColumn },
]

export const UTILITY_NAV: NavItem[] = [
  { href: "/dashboard/audit", label: "Audit", icon: ScrollText, adminOnly: true },
  { href: "/dashboard/console", label: "Console", icon: TerminalSquare, adminOnly: true },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
]

/** Empat tujuan pertama muat di tab bar ponsel; sisanya di menu Lainnya. */
export const MOBILE_TAB_COUNT = 4

export function isActivePath(pathname: string, href: string): boolean {
  return href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
}
