import Logo from "@/components/logo"
import { ModeToggle } from "@/components/mode-toggle"
import { createFileRoute, Outlet } from "@tanstack/react-router"

export const Route = createFileRoute("/auth")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-2 border-b bg-secondary px-4 py-2">
        <Logo variant="navbar" />
        <span className="font-bold text-secondary-foreground">InternGate</span>
        <span className="mr-auto text-xs text-secondary-foreground/50">
          Internship management system
        </span>
        <ModeToggle />
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t bg-secondary px-4 py-2 text-center text-xs text-secondary-foreground/50">
        © {new Date().getFullYear()} InternGate. All rights reserved.
      </footer>
    </div>
  )
}
