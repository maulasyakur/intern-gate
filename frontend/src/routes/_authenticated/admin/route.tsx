import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: ({ context }) => {
    if (context.auth?.role !== "ADMIN") {
      throw redirect({ to: "/" })
    }
  },
})
