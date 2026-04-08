import AnnouncementsLoginPage from "@/features/auth/announcements-card"
import RegisterCard from "@/features/auth/register-form"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/auth/register")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <RegisterCard />
      <AnnouncementsLoginPage />
    </>
  )
}
