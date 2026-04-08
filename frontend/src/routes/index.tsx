import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/")({
  beforeLoad: ({ context }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({ to: "/auth/login" })
    }
    if (context.auth.user?.role === "COORDINATOR") {
      throw redirect({ to: "/coordinator/pending-applications" })
    }
    throw redirect({ to: "/student" })
  },
})
