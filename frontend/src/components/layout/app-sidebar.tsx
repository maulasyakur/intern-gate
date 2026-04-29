import { useLayout } from '@/context/layout-provider'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar'
import { AppTitle } from './app-title'
import { studentSidebarData } from './data/student-sidebar-data'
import { coordinatorSidebarData } from './data/coordinator-sidebar-data'
import { advisorSidebarData } from './data/advisor-sidebar-data'
import { NavGroup } from './nav-group'
import { NavUser } from './nav-user'
import { useAuthStore } from '@/stores/auth-store'
import { adminSidebarData } from './data/admin-sidebar-data'

export function AppSidebar() {
  const { collapsible, variant } = useLayout()
  const {
    auth: { user },
  } = useAuthStore()
  const userRole = user?.role[0] as keyof typeof sidebarData | undefined
  const sidebarData = {
    STUDENT: studentSidebarData,
    COORDINATOR: coordinatorSidebarData,
    ADVISOR: advisorSidebarData,
    ADMIN: adminSidebarData,
  }

  return (
    <Sidebar collapsible={collapsible} variant={variant}>
      <SidebarHeader>
        {/* <TeamSwitcher teams={sidebarData.teams} /> */}

        {/* Replace <TeamSwitch /> with the following <AppTitle />
         /* if you want to use the normal app title instead of TeamSwitch dropdown */}
        <AppTitle />
      </SidebarHeader>
      <SidebarContent>
        {userRole ? (
          sidebarData[userRole]?.navGroups.map((props) => (
            <NavGroup key={props.title} {...props} />
          ))
        ) : (
          <NoRoleSidebar />
        )}
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

function NoRoleSidebar() {
  return (
    <div className='flex h-full items-center justify-center'>
      Somehow you don't have a role assigned. Wierd...
    </div>
  )
}
