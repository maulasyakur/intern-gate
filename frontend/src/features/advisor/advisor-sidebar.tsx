import * as React from "react"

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
import { Link, useNavigate } from "@tanstack/react-router"
import { FileText, LayoutDashboard, LogOutIcon } from "lucide-react"
import { useAuth } from "../auth/auth-context"
import { AppTitle } from "@/components/app-title"

const data = {
  navMain: [
    {
      title: "MAIN",
      items: [
        {
          title: "Dashboard",
          url: "/advisor",
          icon: <LayoutDashboard />,
          isActive: true,
        },
        {
          title: "Commitments",
          url: "/advisor/commitments",
          icon: <FileText />,
        },
      ],
    },
  ],
}

export function AdvisorSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { setOpenMobile, isMobile } = useSidebar()
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleNavigation = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <AppTitle />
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
      </SidebarContent>
      <SidebarFooter className="p-3">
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
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}