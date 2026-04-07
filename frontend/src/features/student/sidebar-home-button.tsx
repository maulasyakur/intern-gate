import { SidebarMenuButton } from "@/components/ui/sidebar"

import Logo from "../../components/logo"
import { Link } from "@tanstack/react-router"

export default function SideBarHomeButton() {
  return (
    <SidebarMenuButton size="lg" asChild>
      <Link to="/student">
        <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Logo />
        </div>
        <div className="flex flex-col gap-0.5 leading-none">
          <span className="font-bold text-accent hover:text-white">
            InternGate
          </span>
          <span className="text-sm text-muted-foreground">
            Hacettepe University · CS Department
          </span>
        </div>
      </Link>
    </SidebarMenuButton>
  )
}
