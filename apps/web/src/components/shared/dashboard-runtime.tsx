"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"
import { TUTORIAL_REPLAY_EVENT } from "@/lib/realtime-events"

const AlertLiveSubscriber = dynamic(
  () => import("@/features/alerts/components/alert-live-subscriber").then((m) => m.AlertLiveSubscriber),
  { ssr: false },
)

const AssistantPanel = dynamic(
  () => import("@/features/assistant/components/assistant-panel").then((m) => m.AssistantPanel),
  { ssr: false },
)

const OnboardingTour = dynamic(
  () => import("@/features/onboarding/components/onboarding-tour").then((m) => m.OnboardingTour),
  { ssr: false },
)

type TourMode = "first-run" | "replay"

export function DashboardRuntime({
  agencyId,
  tutorialCompletedAt,
}: {
  agencyId: string | null
  tutorialCompletedAt: string | null
}) {
  const [tourMode, setTourMode] = useState<TourMode | null>(null)

  useEffect(() => {
    if (tutorialCompletedAt !== null) return

    const frame = requestAnimationFrame(() => setTourMode("first-run"))
    return () => cancelAnimationFrame(frame)
  }, [tutorialCompletedAt])

  useEffect(() => {
    function replayTour() {
      setTourMode("replay")
    }

    window.addEventListener(TUTORIAL_REPLAY_EVENT, replayTour)
    return () => window.removeEventListener(TUTORIAL_REPLAY_EVENT, replayTour)
  }, [])

  return (
    <>
      <AlertLiveSubscriber agencyId={agencyId} />
      <AssistantPanel />
      {tourMode && <OnboardingTour mode={tourMode} onClose={() => setTourMode(null)} />}
    </>
  )
}
