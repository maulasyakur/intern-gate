import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools"
import type { AuthState } from "@/features/auth/auth-context"
import { ThemeProvider } from "@/components/theme-provider"

interface MyRouterContext {
  auth: AuthState
}

const RootLayout = () => (
  <>
    <ThemeProvider>
      <TooltipProvider>
        <Outlet />
      </TooltipProvider>
    </ThemeProvider>
    <Toaster />
    <TanStackRouterDevtools />
  </>
)

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: RootLayout,
})
