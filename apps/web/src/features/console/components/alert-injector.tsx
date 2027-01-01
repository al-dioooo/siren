"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { ArrowUpRight, Plus } from "lucide-react"
import { RULE_LABELS, RULE_TYPES, SEVERITIES, type AgencyCode, type RuleType, type Severity } from "@siren/shared/constants"
import { AgencyTag, Panel, SEVERITY_LABELS, SeverityMark } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { toastManager } from "@/components/ui/toast"
import { postConsole } from "../api"
import type { TestVessel } from "../types"
import { SelectField, VesselField } from "./fields"

const RULE_OPTIONS = RULE_TYPES.map((value) => ({ value, label: RULE_LABELS[value] }))
const SEVERITY_OPTIONS = SEVERITIES.map((value) => ({ value, label: SEVERITY_LABELS[value], icon: <SeverityMark severity={value} className="size-3!" /> }))

/** Alert sintetis untuk menguji feed realtime, toast, dan ping di peta. */
export function AlertInjector({ vessels }: { vessels: TestVessel[] }) {
  const [vesselId, setVesselId] = useState<string | null>(null)
  const [ruleType, setRuleType] = useState<RuleType>("zone_violation")
  const [severity, setSeverity] = useState<Severity>("high")
  const [busy, setBusy] = useState(false)
  const [last, setLast] = useState<{ id: string; agencyCode: AgencyCode } | null>(null)
  const activeId = vessels.some((v) => v.id === vesselId) ? vesselId : null

  const inject = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    const data = await postConsole<{ id: string; agencyCode: AgencyCode }>("alerts", "Alert uji gagal dibuat", { vesselId: activeId, ruleType, severity })
    if (data) {
      setLast(data)
      toastManager.add({ type: "success", title: `Alert uji dikirim ke ${data.agencyCode.replace("_", " ")}`, description: RULE_LABELS[ruleType] })
    }
    setBusy(false)
  }

  return (
    <Panel title="Injeksi alert">
      <form onSubmit={(e) => void inject(e)} className="space-y-4">
        <VesselField vessels={vessels} value={activeId} onChange={setVesselId} />
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField label="Pelanggaran" value={ruleType} options={RULE_OPTIONS} onChange={setRuleType} />
          <SelectField label="Severity" value={severity} options={SEVERITY_OPTIONS} onChange={setSeverity} />
        </div>
        <Button type="submit" disabled={!activeId} loading={busy}><Plus aria-hidden="true" />Buat alert uji</Button>
      </form>
      {last && (
        <div role="status" className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
          <p>Alert terakhir dikirim ke <AgencyTag code={last.agencyCode} /></p>
          <Button variant="outline" size="sm" render={<Link href={`/dashboard/alerts/${last.id}`} />}><ArrowUpRight aria-hidden="true" />Buka alert</Button>
        </div>
      )}
      <p className="mt-4 text-muted-foreground text-xs">
        Alert langsung muncul sebagai toast dan ping di peta. Operator dengan scope Agency Saya hanya melihat alert untuk agency-nya.
      </p>
    </Panel>
  )
}
