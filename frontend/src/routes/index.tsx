import { createFileRoute, redirect } from "@tanstack/react-router"
import { StudentPortal } from "@/components/StudentPortal"

export const Route = createFileRoute("/")({
  component: Index,
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({
        to: "/auth/login",
        search: {
          // Save current location for redirect after login
          redirect: location.href,
        },
      })
    }
  },
})

function Index() {
  return <StudentPortal />
}
