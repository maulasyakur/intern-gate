import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/advisor/")({
  component: function Component() {
    throw redirect({ to: "/advisor/commitments" })
  },
})