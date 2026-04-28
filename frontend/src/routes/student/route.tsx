import { AppSidebar } from "@/features/student/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { ModeToggle } from "@/components/mode-toggle"

export const Route = createFileRoute("/student")({
  component: RouteComponent,
  beforeLoad: ({ context }) => {
    // Redirect if already authenticated
    if (!context.auth.isAuthenticated) {
      throw redirect({ to: "/auth/login" })
    }
  },
})

function RouteComponent() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger variant="outline" className="max-md:scale-125" />
          <div className="ml-auto" />
          <ModeToggle />
        </header>
        <main className="relative">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
