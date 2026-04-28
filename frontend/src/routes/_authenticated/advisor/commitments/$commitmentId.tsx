import { advisorApi, type AdvisorCommitment } from "@/features/advisor-api"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"

export const Route = createFileRoute(
  "/_authenticated/advisor/commitments/$commitmentId"
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { commitmentId } = Route.useParams()
  const navigate = useNavigate()
  const [commitment, setCommitment] = useState<AdvisorCommitment | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [feedback, setFeedback] = useState("")
  const [action, setAction] = useState<"approve" | "reject" | "revision" | null>(null)

  useEffect(() => {
    advisorApi.getPending()
      .then((list) => {
        const found = list.find((r) => String(r.id) === commitmentId)
        if (!found) {
          // Try revision list
          return advisorApi.getRevision().then((rev) => {
            const revFound = rev.find((r) => String(r.id) === commitmentId)
            if (!revFound) toast.error("Commitment not found.")
            setCommitment(revFound ?? null)
          })
        }
        setCommitment(found ?? null)
      })
      .catch(() => toast.error("Failed to load commitment."))
      .finally(() => setLoading(false))
  }, [commitmentId])

  const handleApprove = async () => {
    setActionLoading(true)
    try {
      await advisorApi.approve(Number(commitmentId))
      toast.success("Commitment approved successfully.")
      navigate({ to: "/advisor/commitments" })
    } catch {
      toast.error("Failed to approve commitment.")
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!feedback.trim()) {
      toast.error("Please provide feedback for rejection.")
      return
    }
    setActionLoading(true)
    try {
      await advisorApi.reject(Number(commitmentId), feedback)
      toast.success("Commitment rejected.")
      navigate({ to: "/advisor/commitments" })
    } catch {
      toast.error("Failed to reject commitment.")
    } finally {
      setActionLoading(false)
    }
  }

  const handleRevision = async () => {
    if (!feedback.trim()) {
      toast.error("Please provide feedback for revision request.")
      return
    }
    setActionLoading(true)
    try {
      await advisorApi.requestRevision(Number(commitmentId), feedback)
      toast.success("Revision requested.")
      navigate({ to: "/advisor/commitments" })
    } catch {
      toast.error("Failed to request revision.")
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return <div className="p-8">Loading...</div>
  if (!commitment) return <div className="p-8 text-destructive">Commitment not found.</div>

  const docUrl = `/api/v1/advisor/commitments/${commitmentId}/document`

  return (
    <div className="m-4 space-y-4 md:m-10">
      <div>
        <h1 className="text-xl font-bold">Review Commitment Document</h1>
        <p className="text-sm text-muted-foreground">
          {commitment.studentFirstName} {commitment.studentLastName} — {commitment.companyName}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Student Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">
                {commitment.studentFirstName} {commitment.studentLastName}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Email</span>
              <span className="font-medium">{commitment.studentEmail}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Company</span>
              <span className="font-medium">{commitment.companyName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Address</span>
              <span className="font-medium">{commitment.companyAddress}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Period</span>
              <span className="font-medium">
                {commitment.startDate} — {commitment.endDate}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Type</span>
              <span className="font-medium">
                {commitment.isMultidisciplinary ? "Multidisciplinary" : "Standard"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Commitment Document</CardTitle>
            <CardDescription>
              PDF document submitted by the student
            </CardDescription>
          </CardHeader>
          <CardContent>
            <iframe
              src={docUrl}
              className="h-[300px] w-full rounded border bg-muted"
              title="Commitment Document"
            />
          </CardContent>
        </Card>
      </div>

      {commitment.advisorFeedback && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-base text-destructive">
              Previous Feedback
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{commitment.advisorFeedback}</p>
          </CardContent>
        </Card>
      )}

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {action === null ? (
            <div className="flex gap-2">
              <Button onClick={() => setAction("approve")}>Approve</Button>
              <Button variant="outline" onClick={() => setAction("revision")}>
                Request Revision
              </Button>
              <Button variant="destructive" onClick={() => setAction("reject")}>
                Reject
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="feedback">
                  {action === "approve"
                    ? "Comment (optional)"
                    : "Feedback (required)"}
                </Label>
                <Textarea
                  id="feedback"
                  placeholder={
                    action === "approve"
                      ? "Optional comment..."
                      : "Provide feedback..."
                  }
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                {action === "approve" && (
                  <Button
                    onClick={handleApprove}
                    disabled={actionLoading}
                  >
                    {actionLoading ? "Submitting..." : "Confirm Approval"}
                  </Button>
                )}
                {action === "reject" && (
                  <Button
                    variant="destructive"
                    onClick={handleReject}
                    disabled={actionLoading || !feedback.trim()}
                  >
                    {actionLoading ? "Submitting..." : "Confirm Rejection"}
                  </Button>
                )}
                {action === "revision" && (
                  <Button
                    onClick={handleRevision}
                    disabled={actionLoading || !feedback.trim()}
                  >
                    {actionLoading ? "Submitting..." : "Request Revision"}
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => {
                    setAction(null)
                    setFeedback("")
                  }}
                  disabled={actionLoading}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}