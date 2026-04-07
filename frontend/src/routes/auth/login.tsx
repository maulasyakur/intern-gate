import AnnouncementsLoginPage from "@/features/auth/announcements-card"
import { LoginCard } from "@/features/auth/login-card"
import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/auth/login")({
  component: RouteComponent,
  validateSearch: (search) => ({
    redirect: (search.redirect as string) || "/",
  }),
  beforeLoad: ({ context, search }) => {
    // Redirect if already authenticated
    if (context.auth.isAuthenticated) {
      throw redirect({ to: search.redirect })
    }
  },
})

function RouteComponent() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 p-4 md:mt-24 md:grid md:grid-cols-2 md:items-start">
      <LoginCard />
      <AnnouncementsLoginPage />
    </div>
  )
}
