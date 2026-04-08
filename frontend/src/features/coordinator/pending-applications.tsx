import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import {
  UserIcon,
  BriefcaseIcon,
  CalendarIcon,
  CheckCircle2Icon,
  XCircleIcon,
  RefreshCwIcon,
  Undo2,
} from "lucide-react"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item"
import { Link } from "@tanstack/react-router"

// ─── tiny helper components ───────────────────────────────────────────────────

function InfoRow({
  label,
  value,
  valueClassName,
}: {
  label: string
  value: React.ReactNode
  valueClassName?: string
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
        {label}
      </span>
      <span className={`text-sm font-medium ${valueClassName ?? ""}`}>
        {value}
      </span>
    </div>
  )
}

function StatusBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-sm font-medium ${ok ? "text-emerald-600" : "text-destructive"}`}
    >
      {label} {ok ? "✓" : "✗"}
    </span>
  )
}

// ─── mock data ────────────────────────────────────────────────────────────────

const application = {
  student: {
    fullName: "A*** Y****",
    studentId: "b21000001",
    email: "a.y***@cs.hacettepe.edu.tr",
    academicYear: "3rd Year (transitioning to 4th)",
    internshipCourse: "BBM325",
    previousInternships: "None (this is first)",
    academicAdvisor: "Prof. Gordon Freeman",
    registrationStatus: "Active",
  },
  company: {
    name: "EvilCorp Inc",
    address: "Paper Street, Placeholder Building, Void / Nowhere 12421",
    supervisorEmail: "supervisor@evilcorp.com",
    departmentRole: "Software Engineering",
  },
  period: {
    startDate: "01 Jul 2026",
    endDate: "08 Aug 2026",
    workingDays: 30,
    workingDaysOk: true,
    overlapsWithSemester: false,
    duplicateOrganization: false,
    applicationStatus: "Pending",
  },
}

export default function ReviewApplicationCards({
  studentId,
}: {
  studentId: string
}) {
  return (
    <div className="md:pd-10 space-y-4 p-4">
      <Link
        to={"/coordinator/pending-applications"}
        className="flex items-center gap-2 hover:underline"
      >
        <Undo2 />
        Back to pending applications list
      </Link>

      {/* Student hero banner */}
      <Item variant={"muted"}>
        <ItemContent>
          <ItemTitle className="text-lg font-semibold">
            {application.student.fullName}
          </ItemTitle>
          <ItemDescription>
            Computer Engineering · Hacettepe University
          </ItemDescription>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge>BBM325 — 2nd Year Internship</Badge>
            <Badge>Active Student</Badge>
            <Badge>3rd Year</Badge>
          </div>
        </ItemContent>
      </Item>

      {/* ── Student Information ─────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-3 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
            <UserIcon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <CardTitle className="text-base">Student Information</CardTitle>
            <CardDescription className="text-xs">
              Academic and personal details
            </CardDescription>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-5">
          <div className="grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-3">
            <InfoRow label="Full Name" value={application.student.fullName} />
            <InfoRow
              label="Student ID"
              value={studentId}
              valueClassName="text-blue-600"
            />
            <InfoRow
              label="Email"
              value={application.student.email}
              valueClassName="text-blue-600"
            />
            <InfoRow
              label="Academic Year"
              value={application.student.academicYear}
            />
            <InfoRow
              label="Internship Course"
              value={application.student.internshipCourse}
            />
            <InfoRow
              label="Previous Internships"
              value={application.student.previousInternships}
            />
            <InfoRow
              label="Academic Advisor"
              value={application.student.academicAdvisor}
            />
            <InfoRow
              label="Registration Status"
              value={application.student.registrationStatus}
              valueClassName="text-emerald-600"
            />
          </div>
        </CardContent>
      </Card>

      {/* ── Company Information ─────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-3 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
            <BriefcaseIcon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <CardTitle className="text-base">Company Information</CardTitle>
            <CardDescription className="text-xs">
              Verify company legitimacy before approving
            </CardDescription>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-5">
          <div className="grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-3">
            <InfoRow label="Company Name" value={application.company.name} />
            <InfoRow
              label="Department / Role"
              value={application.company.departmentRole}
            />
            <div className="col-span-2 md:col-span-1">
              <InfoRow
                label="Company Address"
                value={application.company.address}
              />
            </div>
            <InfoRow
              label="Supervisor's Company Email"
              value={application.company.supervisorEmail}
              valueClassName="text-blue-600"
            />
          </div>
        </CardContent>
      </Card>

      {/* ── Proposed Internship Period ──────────────────────────────────────── */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-3 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <CardTitle className="text-base">
              Proposed Internship Period
            </CardTitle>
            <CardDescription className="text-xs">
              Duration and scheduling validation
            </CardDescription>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-5">
          <div className="grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-3">
            <InfoRow
              label="Start Date"
              value={application.period.startDate}
              valueClassName="text-blue-600 font-semibold"
            />
            <InfoRow
              label="End Date"
              value={application.period.endDate}
              valueClassName="text-blue-600 font-semibold"
            />
            <InfoRow
              label="Working Days"
              value={
                <StatusBadge
                  ok={application.period.workingDaysOk}
                  label={`${application.period.workingDays} days`}
                />
              }
            />
            <InfoRow
              label="Overlaps with Semester"
              value={
                <StatusBadge
                  ok={!application.period.overlapsWithSemester}
                  label={application.period.overlapsWithSemester ? "Yes" : "No"}
                />
              }
            />
            <InfoRow
              label="Duplicate Organization"
              value={
                <StatusBadge
                  ok={!application.period.duplicateOrganization}
                  label={
                    application.period.duplicateOrganization ? "Yes" : "No"
                  }
                />
              }
            />
            <InfoRow
              label="Application Status"
              value={
                <span className="font-semibold text-amber-500">
                  {application.period.applicationStatus}
                </span>
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* ── Your Decision ──────────────────────────────────────────────────── */}
      <Card className="border-t-2 border-t-destructive/40">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold tracking-wide text-destructive/80 uppercase">
            Your Decision
          </CardTitle>
          <CardDescription className="text-xs">
            Comments (required if rejecting or requesting revision)
          </CardDescription>
        </CardHeader>
        <Separator />
        <CardContent className="space-y-4 pt-4">
          <Textarea
            placeholder="Add comments for the student. Required if rejecting or requesting revision..."
            className="min-h-30 resize-y text-sm"
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button className="flex-1 gap-2 bg-[#1e2a4a] text-white hover:bg-[#2a3a60]">
              <CheckCircle2Icon className="h-4 w-4" />
              Approve &amp; Send Token
            </Button>
            <Button variant="outline" className="flex-1 gap-2">
              <RefreshCwIcon className="h-4 w-4" />
              Request Revision
            </Button>
            <Button
              variant="outline"
              className="flex-1 gap-2 border-destructive/30 text-destructive hover:border-destructive/60 hover:text-destructive"
            >
              <XCircleIcon className="h-4 w-4" />
              Reject
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
