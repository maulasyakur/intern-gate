import { useState, useEffect } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { CheckCircle2Icon, XCircleIcon, BuildingIcon } from "lucide-react"
import { supervisorApi, type SupervisorRegistrationDetails } from "@/features/supervisor-api"
import { toast } from "sonner"
import Logo from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"

export const Route = createFileRoute("/_authenticated/supervisor/verify")({
  validateSearch: (search) => ({
    token: String(search.token ?? ""),
  }),
  component: SupervisorVerifyPage,
})

type Stage = "otp" | "decision" | "reject-feedback" | "done"

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-muted/60 p-3">
      <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
        {label}
      </span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  )
}

function SupervisorVerifyPage() {
  const { token } = Route.useSearch()

  const [stage, setStage] = useState<Stage>("otp")
  const [otp, setOtp] = useState("")
  const [feedback, setFeedback] = useState("")
  const [details, setDetails] = useState<SupervisorRegistrationDetails | null>(null)
  const [loading, setLoading] = useState(false)
  const [doneMessage, setDoneMessage] = useState("")
  const [tokenError, setTokenError] = useState<string | null>(null)
  const [tokenChecking, setTokenChecking] = useState(true)

  useEffect(() => {
    if (!token) {
      setTokenError("Invalid link. No token found in URL.")
      setTokenChecking(false)
      return
    }
    supervisorApi.validateToken(token)
      .then(() => setTokenChecking(false))
      .catch((err: unknown) => {
        const status = (err as { response?: { status?: number } })?.response?.status
        if (status === 410) {
          setTokenError("This link has expired. Please contact the coordinator to request a new one.")
        } else {
          setTokenError("This link is invalid. Please check your email for the correct link.")
        }
        setTokenChecking(false)
      })
  }, [token])

  if (tokenChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">Validating link...</p>
      </div>
    )
  }

  if (tokenError) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Link Unavailable</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{tokenError}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handleVerify = async () => {
    if (!otp.trim()) return
    setLoading(true)
    try {
      const data = await supervisorApi.verify(token, otp.trim())
      setDetails(data)
      setStage("decision")
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status
      if (status === 401) {
        toast.error("Incorrect verification code. Please try again.")
      } else {
        toast.error("Verification failed. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async () => {
    setLoading(true)
    try {
      await supervisorApi.confirm(token, otp)
      setDoneMessage("You have confirmed the internship. The student has been notified and their internship is now active.")
      setStage("done")
    } catch {
      toast.error("Failed to confirm. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async () => {
    if (!feedback.trim()) return
    setLoading(true)
    try {
      await supervisorApi.reject(token, otp, feedback.trim())
      setDoneMessage("You have rejected the internship acceptance. The student and coordinator have been notified.")
      setStage("done")
    } catch {
      toast.error("Failed to submit rejection. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle variant="floating" />
      </div>
      <div className="mb-6 flex items-center gap-2">
        <Logo />
        <div>
          <div className="text-lg font-bold text-accent">InternGate</div>
          <div className="text-sm text-muted-foreground">Hacettepe University · CS Department</div>
        </div>
      </div>
      <Card className="w-full max-w-lg">
        {stage === "otp" && (
          <>
            <CardHeader>
              <CardTitle>Verify Your Identity</CardTitle>
              <CardDescription>
                Enter the 6-digit verification code sent to your email address.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">Verification Code</Label>
                <Input
                  id="otp"
                  placeholder="000000"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                  className="text-center text-lg tracking-widest"
                />
              </div>
              <Button className="w-full" onClick={handleVerify} disabled={otp.length !== 6 || loading}>
                {loading ? "Verifying..." : "Verify"}
              </Button>
            </CardContent>
          </>
        )}

        {stage === "decision" && details && (
          <>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/15">
                  <BuildingIcon className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <CardTitle>Internship Application Review</CardTitle>
                  <CardDescription>
                    {details.studentFirstName} {details.studentLastName} has applied for an internship at your company.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <Separator />
            <CardContent className="pt-5">
              <div className="grid grid-cols-2 gap-3">
                <InfoRow label="Student" value={`${details.studentFirstName} ${details.studentLastName}`} />
                <InfoRow label="Company" value={details.companyName} />
                <InfoRow label="Company Address" value={details.companyAddress} />
                <InfoRow label="Start Date" value={details.startDate} />
                <InfoRow label="End Date" value={details.endDate} />
              </div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button className="flex-1" onClick={handleConfirm} disabled={loading}>
                  <CheckCircle2Icon className="mr-2 h-4 w-4" />
                  {loading ? "Confirming..." : "Confirm Internship"}
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-destructive text-destructive hover:bg-destructive/10"
                  onClick={() => setStage("reject-feedback")}
                  disabled={loading}
                >
                  <XCircleIcon className="mr-2 h-4 w-4" />
                  Reject
                </Button>
              </div>
            </CardContent>
          </>
        )}

        {stage === "reject-feedback" && (
          <>
            <CardHeader>
              <CardTitle>Reason for Rejection</CardTitle>
              <CardDescription>
                Please provide a reason so the student and coordinator can be informed.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="feedback">Reason</Label>
                <Textarea
                  id="feedback"
                  placeholder="Explain why you are rejecting this internship application..."
                  rows={4}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStage("decision")} disabled={loading} className="flex-1">
                  Back
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={handleReject}
                  disabled={!feedback.trim() || loading}
                >
                  {loading ? "Submitting..." : "Submit Rejection"}
                </Button>
              </div>
            </CardContent>
          </>
        )}

        {stage === "done" && (
          <>
            <CardHeader>
              <CardTitle>Done</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{doneMessage}</p>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  )
}
