import { createFileRoute, Link } from "@tanstack/react-router"

export const Route = createFileRoute("/")({
  component: Index,
})

function Index() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      Welcome! Please go to{" "}
      <Link to="/auth/login" className="text-blue-500 hover:underline">
        /auth/login
      </Link>{" "}
      to see the login card.
    </div>
  )
}
