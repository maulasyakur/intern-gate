import { SidebarProvider } from "@/components/ui/sidebar"
import { StudentAppSidebar } from "@/features/student/app-sidebar"
import { createFileRoute, Outlet } from "@tanstack/react-router"

export const Route = createFileRoute("/student")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <SidebarProvider>
      <StudentAppSidebar />
      <main>
        <Outlet />
      </main>
    </SidebarProvider>
  )
}
