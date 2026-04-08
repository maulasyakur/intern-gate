import AnnouncementsLoginPage from "@/features/auth/announcements-card"
import { LoginCard } from "@/features/auth/login-form"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/auth/login")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <LoginCard />
      <AnnouncementsLoginPage />
    </>
  )
}
