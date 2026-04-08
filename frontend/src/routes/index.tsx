import { createFileRoute, redirect } from "@tanstack/react-router"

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
    } else {
      console.log("authenticated")
      throw redirect({ to: "/student" })
    }
  },
})

function Index() {
  return <div>Hello from home!</div>
}
