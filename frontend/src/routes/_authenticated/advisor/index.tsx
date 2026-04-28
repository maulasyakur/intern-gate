import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/_authenticated/advisor/")({
  component: function Component() {
    throw redirect({ to: "/advisor/commitments" })
  },
})