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
} from "@/components/ui/sidebar"
import {
  Home,
  Briefcase,
  FileText,
  Calendar,
  MessageSquare,
  User,
  Settings,
  Bell,
  BookOpen,
  Award,
  LogOut,
} from "lucide-react"
import { useAuth } from "@/features/auth/auth-context"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Link } from "@tanstack/react-router"

export function StudentAppSidebar() {
  const { user, logout } = useAuth()

  const menuItems = [
    {
      title: "Dashboard",
      icon: Home,
      url: "/student",
    },
    {
      title: "Internships",
      icon: Briefcase,
      url: "/student/internships",
    },
    {
      title: "Courses",
      icon: BookOpen,
      url: "/student/courses",
    },
    {
      title: "Documents",
      icon: FileText,
      url: "/student/documents",
    },
    {
      title: "Calendar",
      icon: Calendar,
      url: "/student/calendar",
    },
    {
      title: "Messages",
      icon: MessageSquare,
      url: "/student/messages",
    },
    {
      title: "Achievements",
      icon: Award,
      url: "/student/achievements",
    },
    {
      title: "Notifications",
      icon: Bell,
      url: "/student/notifications",
    },
  ]

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Briefcase className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">Student Portal</span>
            <span className="text-xs text-muted-foreground">InternGate</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link to="/student/profile">
                    <User className="h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link to="/student/settings">
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-2 px-2 py-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src="" />
            <AvatarFallback>
              {user?.username?.charAt(0)?.toUpperCase() || "S"}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-1 flex-col text-sm">
            <span className="font-medium">{user?.username || "Student"}</span>
            <span className="text-xs text-muted-foreground">
              {user?.email || "student@university.edu"}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
