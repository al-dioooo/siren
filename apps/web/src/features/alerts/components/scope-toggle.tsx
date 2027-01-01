"use client"

import { Building2, ChevronDown } from "lucide-react"
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"
import { Button } from "@/components/ui/button"
import { Menu, MenuPopup, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "@/components/ui/menu"

const SCOPES = ["mine", "all"] as const
type Scope = (typeof SCOPES)[number]
const SCOPE_LABELS: Record<Scope, string> = { mine: "Agency Saya", all: "Semua Agency" }

/** Cakupan data lewat `?scope=`, supaya tautan membawa cakupan yang sama. */
export function ScopeToggle() {
  const [{ scope }, setParams] = useQueryStates({ scope: parseAsStringLiteral(SCOPES).withDefault("mine"), cursor: parseAsString }, { shallow: false })
  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" data-tour="scope-toggle" aria-label={`Cakupan data: ${SCOPE_LABELS[scope]}`} className="max-sm:size-9 max-sm:px-0" />}>
        <Building2 aria-hidden="true" />
        <span className="max-sm:hidden">{SCOPE_LABELS[scope]}</span>
        <ChevronDown className="max-sm:hidden" aria-hidden="true" />
      </MenuTrigger>
      <MenuPopup align="end">
        <MenuRadioGroup value={scope} onValueChange={(next) => void setParams({ scope: next as Scope, cursor: null })}>
          {SCOPES.map((value) => (
            <MenuRadioItem key={value} value={value}>{SCOPE_LABELS[value]}</MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuPopup>
    </Menu>
  )
}
