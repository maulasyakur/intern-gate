import AnnouncementsLoginPage from "@/features/auth/announcements-card"
import RegisterCard from "@/features/auth/register-card"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/auth/register")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 p-4 md:mt-24 md:grid md:grid-cols-2 md:items-start">
      <RegisterCard />
      <AnnouncementsLoginPage />
    </div>
  )
}
