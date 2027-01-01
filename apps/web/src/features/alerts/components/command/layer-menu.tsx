"use client"

import type { ReactNode } from "react"
import { Layers } from "lucide-react"
import type { LayerKey, LayerVisibility } from "@/components/map/theme"
import { Button } from "@/components/ui/button"
import { Menu, MenuCheckboxItem, MenuPopup, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"

const LAYERS: { key: LayerKey; name: string; territory?: true; swatch: ReactNode }[] = [
  { key: "wpp", name: "Wilayah pengelolaan (WPP)", territory: true, swatch: <path d="M1 8h18" strokeWidth="1" /> },
  { key: "eez", name: "Batas ZEE Indonesia", territory: true, swatch: <path d="M1 8h18" strokeWidth="2" strokeDasharray="6 2 1.5 2" /> },
  { key: "mpa", name: "Kawasan konservasi (MPA)", territory: true, swatch: <rect x="2" y="3" width="16" height="10" fill="currentColor" fillOpacity="0.35" stroke="none" /> },
  { key: "vessels", name: "Kapal", swatch: <path d="M10 1l5 14-5-3-5 3z" fill="currentColor" stroke="none" /> },
  {
    key: "heatmap",
    name: "Kepadatan kapal",
    swatch: (
      <>
        <circle cx="10" cy="8" r="6.5" fill="currentColor" fillOpacity="0.25" stroke="none" />
        <circle cx="10" cy="8" r="3" fill="currentColor" stroke="none" />
      </>
    ),
  },
  {
    key: "tracks",
    name: "Lintasan (putus-putus: AIS hilang)",
    swatch: (
      <>
        <path d="M1 8h9" strokeWidth="2" />
        <path d="M11 8h8" strokeWidth="2" strokeDasharray="2.5 2" className="stroke-severity-critical" />
      </>
    ),
  },
]

/** Sakelar lapisan sekaligus legenda peta. */
export function LayerMenu({ layers, onChange }: { layers: LayerVisibility; onChange: (layers: LayerVisibility) => void }) {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>
        <Layers aria-hidden="true" />
        Lapisan
      </MenuTrigger>
      <MenuPopup align="start" className="w-84 max-w-[calc(100vw-2rem)]">
        {LAYERS.map(({ key, name, territory, swatch }) => (
          <MenuCheckboxItem key={key} variant="switch" checked={layers[key]} onCheckedChange={(on) => onChange({ ...layers, [key]: on })}>
            <span className="flex items-center gap-2.5">
              <svg viewBox="0 0 20 16" className={cn("h-4 w-5 shrink-0", territory && "text-jurisdiction")} fill="none" stroke="currentColor" aria-hidden="true">
                {swatch}
              </svg>
              {name}
            </span>
          </MenuCheckboxItem>
        ))}
      </MenuPopup>
    </Menu>
  )
}
