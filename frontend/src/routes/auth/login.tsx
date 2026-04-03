import AnnouncementsLoginPage from "@/features/auth/announcements-login-page"
import { LoginCard } from "@/features/auth/login-card"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/auth/login")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex w-full flex-1 items-center justify-center p-6 md:p-10">
      <div className="flex max-w-3xl flex-col gap-4 md:grid md:grid-cols-2">
        <LoginCard className="w-full" />
        <AnnouncementsLoginPage />
      </div>
    </div>
  )
}
