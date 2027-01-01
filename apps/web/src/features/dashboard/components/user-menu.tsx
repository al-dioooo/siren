"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Menu, MenuGroup, MenuGroupLabel, MenuItem, MenuPopup, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { toastManager } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"
import { UTILITY_NAV } from "../nav-items"

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("")
}

export function UserMenu({ name, agency, role, admin }: { name: string; agency: string | null; role: string; admin: boolean }) {
  const router = useRouter()

  async function signOut() {
    const error = await authClient.signOut().then(
      (result) => result.error?.message ?? (result.error ? "Layanan login menolak permintaan." : null),
      () => "Layanan login tidak menjawab. Periksa koneksi, lalu coba lagi.",
    )
    if (error) {
      toastManager.add({ type: "error", title: "Belum bisa keluar", description: error })
      return
    }
    router.push("/login")
    router.refresh()
  }

  return (
    <Menu>
      <MenuTrigger aria-label={`Menu pengguna ${name}`} className="relative cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5">
        <Avatar>
          <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">{initials(name)}</AvatarFallback>
        </Avatar>
      </MenuTrigger>
      <MenuPopup align="end" className="min-w-56">
        <MenuGroup>
          <MenuGroupLabel>
            <span className="block text-foreground text-sm">{name}</span>
            {[agency?.replace("_", " "), role].filter(Boolean).join(", ")}
          </MenuGroupLabel>
        </MenuGroup>
        <MenuSeparator />
        {UTILITY_NAV.filter((item) => admin || !item.adminOnly).map(({ href, label, icon: Icon }) => (
          <MenuItem key={href} render={<Link href={href} />}>
            <Icon aria-hidden="true" />
            {label}
          </MenuItem>
        ))}
        <MenuSeparator />
        <MenuItem onClick={() => void signOut()}>
          <LogOut aria-hidden="true" />
          Keluar
        </MenuItem>
      </MenuPopup>
    </Menu>
  )
}
