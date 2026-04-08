import React from "react"
import { useAuth } from "@/features/auth/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Building2,
  Clock,
  FileText,
  Bell,
  CheckCircle,
  AlertTriangle,
  Calendar,
  Briefcase,
  ChevronRight,
  User,
  LogOut,
  HelpCircle,
  MessageSquare,
} from "lucide-react"

export function StudentPortal() {
  const { user, logout } = useAuth()

  // Mock data - replace with real API calls
  const stats = {
    activeInternships: 1,
    daysCompleted: 45,
    totalDays: 60,
    documentsSubmitted: 2,
    totalDocuments: 3,
    notifications: 3,
  }

  const currentInternship = {
    course: "BBM325",
    company: "XXXXX A.Ş.",
    startDate: "DD/MM/YYYY",
    endDate: "DD/MM/YYYY",
    status: "active",
  }

  const internshipHistory = [
    {
      company: "XXXXX A.Ş.",
      course: "BBM325",
      days: 60,
      dateRange: "DD/MM/YYYY – DD/MM/YYYY",
      status: "active",
    },
    {
      company: "BBM425 slot",
      course: "BBM425",
      days: null,
      dateRange: "Requires 1 semester gap",
      status: "pending",
    },
  ]

  const deadlines = [
    {
      title: "Report Submission",
      course: "BBM325",
      dueDate: "DD/MM/YYYY",
      daysLeft: 5,
      urgency: "urgent",
    },
    {
      title: "Feedback Survey",
      course: null,
      dueDate: "DD/MM/YYYY",
      daysLeft: 15,
      urgency: "soon",
    },
    {
      title: "BBM425 Application Opens",
      course: null,
      dueDate: "Next semester",
      daysLeft: null,
      urgency: "ok",
    },
  ]

  const notifications = [
    {
      text: "Your internship report is due in 5 days",
      time: "2 hours ago",
      unread: true,
      type: "urgent",
    },
    {
      text: "Supervisor has confirmed your internship acceptance",
      time: "3 days ago",
      unread: true,
      type: "info",
    },
    {
      text: "Coordinator approved your application",
      time: "5 days ago",
      unread: true,
      type: "success",
    },
  ]

  const progressSteps = [
    { label: "Applied", status: "done" },
    { label: "Approved", status: "done" },
    { label: "Submit Report", status: "active" },
    { label: "Finalised", status: "pending" },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Topbar */}
      <header className="border-b border-gray-200 bg-white px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-purple-100">
                <Building2 className="h-4 w-4 text-purple-600" />
              </div>
              <span className="text-lg font-semibold">InternGate</span>
              <span className="text-sm text-gray-500">Student Portal</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Bell className="h-5 w-5 text-gray-600" />
              <Badge className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center bg-red-500 p-0 text-xs">
                {stats.notifications}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200">
                <User className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium">
                {user?.username || "Student"}
              </span>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="min-h-[calc(100vh-73px)] w-64 border-r border-gray-200 bg-white">
          <div className="p-4">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                <span className="text-sm font-medium text-purple-600">A.Y</span>
              </div>
              <div>
                <div className="text-sm font-medium">
                  {user?.username || "A*** Y***"}
                </div>
                <div className="text-xs text-gray-500">
                  Student · ID: 21XXXXXXXX
                </div>
              </div>
            </div>
            <Badge variant="secondary" className="mb-4">
              BBM325 Active
            </Badge>
          </div>

          <nav className="px-4">
            <div className="mb-6 space-y-1">
              <div className="flex items-center gap-3 rounded-lg bg-purple-50 px-3 py-2 text-purple-700">
                <Building2 className="h-4 w-4" />
                <span className="text-sm font-medium">Dashboard</span>
              </div>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50">
                <Briefcase className="h-4 w-4" />
                <span className="text-sm">My Internships</span>
              </div>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50">
                <FileText className="h-4 w-4" />
                <span className="text-sm">Apply for Internship</span>
              </div>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50">
                <FileText className="h-4 w-4" />
                <span className="text-sm">Submit Report</span>
              </div>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50">
                <MessageSquare className="h-4 w-4" />
                <span className="text-sm">Feedback Survey</span>
              </div>
            </div>

            <Separator className="mb-6" />

            <div className="mb-6 space-y-1">
              <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50">
                <Clock className="h-4 w-4" />
                <span className="text-sm">Deadlines</span>
                <Badge variant="destructive" className="ml-auto">
                  2
                </Badge>
              </div>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50">
                <Bell className="h-4 w-4" />
                <span className="text-sm">Notifications</span>
                <Badge className="ml-auto">3</Badge>
              </div>
            </div>

            <Separator className="mb-6" />

            <div className="space-y-1">
              <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50">
                <HelpCircle className="h-4 w-4" />
                <span className="text-sm">Help & FAQ</span>
              </div>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50">
                <MessageSquare className="h-4 w-4" />
                <span className="text-sm">Contact Coordinator</span>
              </div>
            </div>
          </nav>

          <div className="absolute right-0 bottom-0 left-0 w-64 border-t border-gray-200 p-4">
            <div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50">
              <User className="h-4 w-4" />
              <span className="text-sm">My Profile</span>
            </div>
            <div
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-red-600 hover:bg-red-50"
              onClick={logout}
            >
              <LogOut className="h-4 w-4" />
              <span className="text-sm">Log Out</span>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Breadcrumb */}
          <div className="mb-6">
            <span className="text-sm font-medium text-gray-900">Dashboard</span>
          </div>

          {/* Page Header */}
          <div className="mb-6">
            <div className="mb-1 text-sm text-gray-500">Student Portal</div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user?.username || "Student"}
            </h1>
            <p className="mt-1 text-gray-600">
              Here's a summary of your internship status and upcoming actions.
            </p>
          </div>

          {/* Alert */}
          <div className="mb-6 flex items-start gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-yellow-600" />
            <div>
              <div className="font-medium text-yellow-800">
                Report submission deadline approaching
              </div>
              <div className="mt-1 text-sm text-yellow-700">
                Your internship report for BBM325 is due in 5 days. Submit
                before DD/MM/YYYY to avoid an invalid internship.
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-red-600">
                  {stats.activeInternships}
                </div>
                <div className="text-sm text-gray-600">Active Internship</div>
                <div className="mt-1 text-xs text-gray-500">
                  BBM325 — In progress
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-blue-600">
                  {stats.daysCompleted}
                </div>
                <div className="text-sm text-gray-600">Days Completed</div>
                <div className="mt-1 text-xs text-gray-500">
                  of {stats.totalDays} required days
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-green-600">
                  {stats.documentsSubmitted}/{stats.totalDocuments}
                </div>
                <div className="text-sm text-gray-600">Documents</div>
                <div className="mt-1 text-xs text-gray-500">
                  submitted so far
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-amber-600">
                  {stats.notifications}
                </div>
                <div className="text-sm text-gray-600">Notifications</div>
                <div className="mt-1 text-xs text-gray-500">
                  require attention
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left Column */}
            <div className="space-y-6 lg:col-span-2">
              {/* Current Internship */}
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
                      <Briefcase className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">
                        Current Internship
                      </CardTitle>
                      <p className="text-sm text-gray-600">
                        {currentInternship.course} — Active
                      </p>
                    </div>
                    <Badge className="ml-auto bg-green-100 text-green-800">
                      Active
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Progress Steps */}
                  <div className="mb-6 flex items-center">
                    {progressSteps.map((step, index) => (
                      <React.Fragment key={step.label}>
                        <div
                          className={`flex flex-col items-center gap-2 ${
                            step.status === "done"
                              ? "text-green-600"
                              : step.status === "active"
                                ? "text-red-600"
                                : "text-gray-400"
                          }`}
                        >
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                              step.status === "done"
                                ? "bg-green-600 text-white"
                                : step.status === "active"
                                  ? "bg-red-600 text-white"
                                  : "bg-gray-200 text-gray-600"
                            }`}
                          >
                            {step.status === "done" ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : (
                              index + 1
                            )}
                          </div>
                          <span className="text-xs font-medium">
                            {step.label}
                          </span>
                        </div>
                        {index < progressSteps.length - 1 && (
                          <div
                            className={`mx-4 h-0.5 flex-1 ${
                              step.status === "done"
                                ? "bg-green-400"
                                : "bg-gray-200"
                            }`}
                          />
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Internship Details */}
                  <div className="mb-4 grid grid-cols-3 gap-4">
                    <div className="rounded-lg bg-gray-50 p-3">
                      <div className="mb-1 text-xs font-bold tracking-wide text-gray-500 uppercase">
                        Company
                      </div>
                      <div className="font-semibold">
                        {currentInternship.company}
                      </div>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-3">
                      <div className="mb-1 text-xs font-bold tracking-wide text-gray-500 uppercase">
                        Start Date
                      </div>
                      <div className="font-semibold">
                        {currentInternship.startDate}
                      </div>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-3">
                      <div className="mb-1 text-xs font-bold tracking-wide text-gray-500 uppercase">
                        End Date
                      </div>
                      <div className="font-semibold">
                        {currentInternship.endDate}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button>Submit Report</Button>
                    <Button variant="outline">View Details</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Internship History */}
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                        <Clock className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg text-blue-900">
                          Internship History
                        </CardTitle>
                        <p className="text-sm text-gray-600">
                          BBM325 / BBM425 compliance view
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      View all
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {internshipHistory.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-4 border-b border-gray-100 pb-4 last:border-b-0 last:pb-0"
                      >
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-purple-100">
                          <Briefcase className="h-4 w-4 text-purple-600" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-semibold">
                            {item.company}
                          </div>
                          <div className="text-xs text-gray-600">
                            {item.course} ·{" "}
                            {item.days
                              ? `${item.days} working days`
                              : "Not yet started"}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="mb-1 text-xs text-gray-500">
                            {item.dateRange}
                          </div>
                          <Badge
                            variant={
                              item.status === "active" ? "default" : "secondary"
                            }
                            className="text-xs"
                          >
                            {item.status === "active" ? "Active" : "Pending"}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Deadlines */}
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                        <Calendar className="h-5 w-5 text-amber-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg text-amber-900">
                          Upcoming Deadlines
                        </CardTitle>
                        <p className="text-sm text-gray-600">
                          Don't miss these dates
                        </p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {deadlines.map((deadline, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div
                          className={`h-8 w-1 rounded ${
                            deadline.urgency === "urgent"
                              ? "bg-red-500"
                              : deadline.urgency === "soon"
                                ? "bg-amber-500"
                                : "bg-green-500"
                          }`}
                        />
                        <div className="flex-1">
                          <div className="text-sm font-semibold">
                            {deadline.title}
                          </div>
                          <div className="text-xs text-gray-600">
                            {deadline.course && `${deadline.course} · `}Due{" "}
                            {deadline.dueDate}
                          </div>
                        </div>
                        {deadline.daysLeft && (
                          <Badge
                            variant={
                              deadline.urgency === "urgent"
                                ? "destructive"
                                : deadline.urgency === "soon"
                                  ? "secondary"
                                  : "outline"
                            }
                            className="text-xs"
                          >
                            {deadline.daysLeft} days
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Notifications */}
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                        <Bell className="h-5 w-5 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg text-red-900">
                          Notifications
                        </CardTitle>
                        <p className="text-sm text-gray-600">3 unread</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      View all
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {notifications.map((notification, index) => (
                      <div key={index} className="flex gap-3">
                        <div
                          className={`mt-2 h-2 w-2 flex-shrink-0 rounded-full ${
                            notification.type === "urgent"
                              ? "bg-red-500"
                              : notification.type === "info"
                                ? "bg-amber-500"
                                : "bg-blue-500"
                          }`}
                        />
                        <div className="flex-1">
                          <div className="text-sm leading-relaxed text-gray-900">
                            {notification.text}
                          </div>
                          <div className="mt-1 text-xs text-gray-500">
                            {notification.time}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
