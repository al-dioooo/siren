import { Suspense } from "react"
import { DashboardRuntime } from "@/components/shared/dashboard-runtime"
import { Skeleton } from "@/components/ui/skeleton"
import { LiveIndicator } from "@/features/alerts/components/live-indicator"
import { NlSearch } from "@/features/alerts/components/nl-search"
import { ScopeToggle } from "@/features/alerts/components/scope-toggle"
import { AssistantOpenButton } from "@/features/assistant/components/assistant-open-button"
import { DashboardShell } from "@/features/dashboard/components/dashboard-shell"
import { UserMenu } from "@/features/dashboard/components/user-menu"
import { getSessionOrRedirect, isAdmin } from "@/server/session"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardShell loading admin={false} userMenu={<Skeleton className="size-8 rounded-full" />}>{null}</DashboardShell>}>
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  )
}

async function AuthenticatedDashboard({ children }: { children: React.ReactNode }) {
  const user = await getSessionOrRedirect()
  const admin = isAdmin(user)
  return (
    <DashboardShell
      admin={admin}
      actions={
        <>
          <LiveIndicator />
          <NlSearch />
          <ScopeToggle />
          <AssistantOpenButton />
        </>
      }
      userMenu={<UserMenu name={user.name} agency={user.agency?.code ?? null} role={user.role} admin={admin} />}
    >
      {children}
      <DashboardRuntime agencyId={user.agency?.id ?? null} tutorialCompletedAt={user.tutorialCompletedAt} />
    </DashboardShell>
  )
}
