import { Button } from "@/components/ui/button"
import { useAuth } from "@/features/auth/auth-context"
import { createFileRoute, Link, redirect } from "@tanstack/react-router"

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
  const { logout } = useAuth()

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      Welcome! Please go to{" "}
      <Link
        to="/auth/login"
        className="text-blue-500 hover:underline"
        search={{ redirect: "/" }}
      >
        /auth/login
      </Link>{" "}
      to see the login card.
      <Button onClick={logout}>Log Out</Button>
    </div>
  )
}
