import * as React from "react"

import SideBarHomeButton from "@/components/sidebar-home-button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/theme-toggle"
import { Link, useNavigate } from "@tanstack/react-router"
import { Bookmark, LayoutDashboard, LogOutIcon } from "lucide-react"
import { useAuth } from "../auth/auth-context"

// This is sample data.
const data = {
  versions: ["1.0.1", "1.1.0-alpha", "2.0.0-beta1"],
  navMain: [
    {
      title: "MAIN",
      items: [
        {
            title: "Dashboard",
            url: "/coordinator",
            icon: <LayoutDashboard />,
            isActive: true,
        },,
        {
          title: "Pending Applications",
          url: "/coordinator/pending-applications",
          icon: <Bookmark />,
        },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { setOpenMobile, isMobile } = useSidebar()
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleNavigation = () => {
    // Only close on mobile devices
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SideBarHomeButton />
      </SidebarHeader>
      <SidebarContent>
        {data.navMain.map((item) => (
          <SidebarGroup key={item.title}>
            <SidebarGroupLabel>{item.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {item.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={item.isActive}>
                      <Link to={item.url} onClick={handleNavigation}>
                        {item.icon}
                        {item.title}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        <SidebarGroup>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => {
                logout()
                navigate({ to: "/auth/login" })
              }}
              className="bg-primary"
            >
              <LogOutIcon /> Logout
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-3">
        <ThemeToggle variant="sidebar" />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
