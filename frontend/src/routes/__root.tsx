import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools"
import type { AuthState } from "@/features/auth/auth-context"

interface MyRouterContext {
  auth: AuthState
}

const RootLayout = () => (
  <>
    <TooltipProvider>
      <Outlet />
    </TooltipProvider>
    <Toaster />
    <TanStackRouterDevtools />
  </>
)

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: RootLayout,
})
