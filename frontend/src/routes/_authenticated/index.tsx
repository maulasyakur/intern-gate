import { createFileRoute, notFound, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/_authenticated/")({
  beforeLoad: ({ context }) => {
    const role = context.auth.user?.role
    if (role === "COORDINATOR") {
      throw redirect({ to: "/coordinator" })
    } else if (role === "ADVISOR") {
      throw redirect({ to: "/advisor" })
    } else if (role === "STUDENT") {
      throw redirect({ to: "/student" })
    } else if (role === "ADMIN") {
      throw redirect({ to: "/admin" })
    } else if (!context.auth.isAuthenticated) {
      throw redirect({ to: "/auth/login" })
    } else {
      throw notFound()
    }
  },
})
