import { Suspense } from "react"
import { AgencyTag, Facts, Page, Panel } from "@/components/shared"
import { Skeleton } from "@/components/ui/skeleton"
import { TutorialReplayButton } from "@/features/onboarding/components/tutorial-replay-button"
import { getSessionOrRedirect, isAdmin } from "@/server/session"

export default function SettingsPage() {
  return (
    <Page title="Settings" description="Akun yang sedang Anda pakai dan bantuan memulai.">
      <div className="max-w-3xl space-y-4">
        <Panel title="Akun">
          <Suspense fallback={<Skeleton className="h-37 w-full" />}>
            <AccountFacts />
          </Suspense>
        </Panel>
        <Panel title="Tutorial">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-prose text-muted-foreground">Ulangi pengenalan fitur SIREN. Data dan status akun Anda tidak berubah.</p>
            <TutorialReplayButton />
          </div>
        </Panel>
      </div>
    </Page>
  )
}

async function AccountFacts() {
  const user = await getSessionOrRedirect()
  return (
    <Facts
      items={[
        ["Nama", user.name],
        ["Email", user.email],
        ["Peran", isAdmin(user) ? "Admin" : "Operator"],
        ["Agency", user.agency && <span key="agency"><AgencyTag code={user.agency.code} />, {user.agency.name}</span>],
      ]}
    />
  )
}
