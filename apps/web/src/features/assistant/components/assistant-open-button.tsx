"use client"

import { Scale } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ASSISTANT_OPEN_EVENT } from "@/lib/realtime-events"

/** Membuka asisten hukum; panelnya hidup di layout dashboard. */
export function AssistantOpenButton() {
  return (
    <Button data-tour="assistant" variant="outline" size="icon" aria-label="Buka asisten hukum" title="Asisten hukum (⌘K)" onClick={() => window.dispatchEvent(new Event(ASSISTANT_OPEN_EVENT))}>
      <Scale aria-hidden="true" />
    </Button>
  )
}
