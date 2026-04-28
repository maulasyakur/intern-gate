import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/_authenticated/coordinator/")({
  beforeLoad: ({ context }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({ to: "/auth/login" })
    }
    if (context.auth.user?.role === "STUDENT") {
      throw redirect({ to: "/student" })
    }
    // TODO: Add admin role redirect once admin dashboard is implemented
    throw redirect({ to: "/coordinator/pending-applications" })
  },
})