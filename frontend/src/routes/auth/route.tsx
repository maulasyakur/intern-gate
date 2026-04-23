import Logo from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/auth")({
  component: RouteComponent,
  beforeLoad: ({ context }) => {
    // Redirect if already authenticated
    if (context.auth.isAuthenticated) {
      throw redirect({ to: "/" })
    }
  },
})

function RouteComponent() {
  return (
    <div className="relative mx-auto flex max-w-3xl flex-col gap-4 p-4 md:mt-24 md:grid md:grid-cols-2 md:items-start">
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle variant="floating" />
      </div>
      <div className="col-span-2 my-4 flex items-center justify-center gap-2">
        <Logo />
        <div>
          <div className="text-lg font-bold text-accent">InternGate</div>
          <div className="text-sm text-muted-foreground">
            Hacettepe University · CS Department
          </div>
        </div>
      </div>
      <Outlet />
    </div>
  )
}
