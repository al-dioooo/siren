"use client"

import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TUTORIAL_REPLAY_EVENT } from "@/lib/realtime-events"

export function TutorialReplayButton() {
  return (
    <Button variant="outline" onClick={() => window.dispatchEvent(new Event(TUTORIAL_REPLAY_EVENT))}>
      <RotateCcw aria-hidden="true" />
      Lihat tutorial
    </Button>
  )
}
