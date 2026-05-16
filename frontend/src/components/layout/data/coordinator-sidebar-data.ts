import {
  LayoutDashboard,
  Calendar,
  Clock,
  Bookmark,
  Home,
  UserRound,
  TrendingUp,
  PlusSquare,
  File,
  Target,
  Settings,
  UserCog,
  Palette,
  HelpCircle,
  ClipboardList,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const coordinatorSidebarData: SidebarData = {
  navGroups: [
    {
      title: 'Main',
      items: [
        {
          title: 'Dashboard',
          url: '/',
          icon: LayoutDashboard,
        },
        {
          title: 'Pending Registrations',
          icon: Bookmark,
          url: '/coordinator/pending-registrations',
        },
        {
          title: 'Awaiting Supervisor',
          icon: Clock,
          url: '/coordinator/awaiting-supervisor',
        },
      ],
    },
    {
      title: 'Internships',
      items: [
        {
          title: 'Active Internships',
          icon: Home,
          url: '/coordinator/active-internships',
        },
        {
          title: 'Reports to Review',
          icon: File,
          url: '/coordinator/reports-to-review',
        },
        {
          title: 'Completed Internships',
          icon: Target,
          url: '/coordinator/completed-internships',
        },
      ],
    },
    {
      title: 'Management',
      items: [
        {
          title: 'Student List',
          icon: UserRound,
          url: '/coordinator/student-list',
        },
        {
          title: 'Deadlines & Semesters',
          icon: Calendar,
          url: '/coordinator/deadlines',
        },
        {
          title: 'Statistics',
          icon: TrendingUp,
          url: '/coordinator/statistics',
        },
        {
          title: 'Survey Responses',
          icon: ClipboardList,
          url: '/coordinator/survey-responses',
        },
        {
          title: 'FAQ & Announcements',
          icon: PlusSquare,
          url: '/coordinator/faq',
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          title: 'Settings',
          icon: Settings,
          items: [
            {
              title: 'Profile',
              url: '/settings',
              icon: UserCog,
            },
            {
              title: 'Appearance',
              url: '/settings/appearance',
              icon: Palette,
            },
          ],
        },
        {
          title: 'Help Center',
          url: '/student/faq',
          icon: HelpCircle,
        },
      ],
    },
  ],
}
