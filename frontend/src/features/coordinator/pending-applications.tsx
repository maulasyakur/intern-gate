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
import { useState } from "react"
import { Link, useNavigate } from "@tanstack/react-router"
import { registrationsApi, type PendingRegistration } from "@/features/registrations-api"
import { toast } from "sonner"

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

export default function ReviewApplicationCards({
  registration,
}: {
  registration: PendingRegistration
}) {
  const [feedback, setFeedback] = useState("")
  const navigate = useNavigate()

  const handleApprove = async () => {
    try {
      await registrationsApi.approve(registration.id)
      toast.success("Approved. Supervisor token email sent.")
      navigate({ to: "/coordinator/pending-applications" })
    } catch {
      toast.error("Failed to approve.")
    }
  }

  const handleRevision = async () => {
    if (!feedback.trim()) { toast.error("Feedback is required when requesting revision."); return }
    try {
      await registrationsApi.requestRevision(registration.id, feedback)
      toast.success("Revision requested.")
      navigate({ to: "/coordinator/pending-applications" })
    } catch {
      toast.error("Failed to request revision.")
    }
  }

  const handleReject = async () => {
    if (!feedback.trim()) { toast.error("Feedback is required when rejecting."); return }
    try {
      await registrationsApi.reject(registration.id, feedback)
      toast.success("Registration rejected.")
      navigate({ to: "/coordinator/pending-applications" })
    } catch {
      toast.error("Failed to reject.")
    }
  }

  return (
    <div className="md:pd-10 space-y-4 p-4">
      <Link
        to={"/coordinator/pending-applications"}
        className="flex items-center gap-2 hover:underline"
      >
        <Undo2 />
        Back to pending applications list
      </Link>

      <Item variant={"muted"}>
        <ItemContent>
          <ItemTitle className="text-lg font-semibold">
            Registration #{registration.id}
          </ItemTitle>
          <ItemDescription>{registration.companyName}</ItemDescription>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge>{registration.status}</Badge>
          </div>
        </ItemContent>
      </Item>

      {/* Company Information */}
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
            <InfoRow label="Company Name" value={registration.companyName} />
            <InfoRow
              label="Company Address"
              value={registration.companyAddress}
            />
            <InfoRow
              label="Supervisor Email"
              value={registration.supervisorEmail}
              valueClassName="text-blue-600"
            />
          </div>
        </CardContent>
      </Card>

      {/* Internship Period */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-3 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <CardTitle className="text-base">Proposed Internship Period</CardTitle>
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
              value={registration.startDate}
              valueClassName="text-blue-600 font-semibold"
            />
            <InfoRow
              label="End Date"
              value={registration.endDate}
              valueClassName="text-blue-600 font-semibold"
            />
            <InfoRow
              label="Submitted At"
              value={registration.createdAt.slice(0, 10)}
            />
            <InfoRow
              label="Status"
              value={
                <span className="font-semibold text-amber-500">
                  {registration.status}
                </span>
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Your Decision */}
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
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Add comments for the student. Required if rejecting or requesting revision..."
            className="min-h-30 resize-y text-sm"
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              className="flex-1 gap-2 bg-[#1e2a4a] text-white hover:bg-[#2a3a60]"
              onClick={handleApprove}
            >
              <CheckCircle2Icon className="h-4 w-4" />
              Approve &amp; Send Token
            </Button>
            <Button variant="outline" className="flex-1 gap-2" onClick={handleRevision}>
              <RefreshCwIcon className="h-4 w-4" />
              Request Revision
            </Button>
            <Button
              variant="outline"
              className="flex-1 gap-2 border-destructive/30 text-destructive hover:border-destructive/60 hover:text-destructive"
              onClick={handleReject}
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