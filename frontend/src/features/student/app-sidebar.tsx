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
import { Briefcase, Calendar, LayoutDashboard, LogOutIcon } from "lucide-react"
import { useAuth } from "../auth/auth-context"
import { AppTitle } from "@/components/app-title"

// This is sample data.
const data = {
  versions: ["1.0.1", "1.1.0-alpha", "2.0.0-beta1"],
  navMain: [
    {
      title: "Main",
      items: [
        {
          title: "Dashboard",
          url: "/student",
          icon: <LayoutDashboard />,
          isActive: true,
        },
        {
          title: "My Internships",
          url: "/student/my-internships",
          icon: <Briefcase />,
        },
      ],
    },
    {
      title: "Actions",
      items: [
        {
          title: "Register Internship",
          url: "/student/register-internship",
          icon: <Calendar />,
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
