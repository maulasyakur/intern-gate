import { useState, useEffect } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { CheckCircle2Icon, BuildingIcon } from "lucide-react"
import { supervisorEvaluationApi, type SupervisorRegistrationDetails } from "@/features/supervisor-evaluation-api"
import { toast } from "sonner"
import Logo from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"

export const Route = createFileRoute("/_authenticated/supervisor/evaluate")({
  validateSearch: (search) => ({
    token: String(search.token ?? ""),
  }),
  component: SupervisorEvaluatePage,
})

type Stage = "otp" | "form" | "done"

function RatingInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`h-9 w-9 rounded-md border text-sm font-medium transition-colors ${
              value === n
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-background hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}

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

function SupervisorEvaluatePage() {
  const { token } = Route.useSearch()

  const [stage, setStage] = useState<Stage>("otp")
  const [otp, setOtp] = useState("")
  const [details, setDetails] = useState<SupervisorRegistrationDetails | null>(null)
  const [loading, setLoading] = useState(false)
  const [doneMessage, setDoneMessage] = useState("")
  const [tokenError, setTokenError] = useState<string | null>(null)
  const [tokenChecking, setTokenChecking] = useState(true)

  // Form state
  const [discipline, setDiscipline] = useState(0)
  const [workEffort, setWorkEffort] = useState(0)
  const [relations, setRelations] = useState(0)
  const [attendanceNote, setAttendanceNote] = useState("")
  const [comprehension, setComprehension] = useState(0)
  const [completionSpeed, setCompletionSpeed] = useState(0)
  const [teamWork, setTeamWork] = useState(0)
  const [programmingLevel, setProgrammingLevel] = useState(0)
  const [engineeringRequirementMet, setEngineeringRequirementMet] = useState(false)
  const [supervisorMajor, setSupervisorMajor] = useState("")
  const [finalGrade, setFinalGrade] = useState(0)
  const [isSuccessful, setIsSuccessful] = useState(false)
  const [digitalSignature, setDigitalSignature] = useState("")

  useEffect(() => {
    if (!token) {
      setTokenError("Invalid link. No token found in URL.")
      setTokenChecking(false)
      return
    }
    supervisorEvaluationApi.validateToken(token)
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
      const data = await supervisorEvaluationApi.verify(token, otp.trim())
      setDetails(data)
      setStage("form")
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

  const handleSubmit = async () => {
    if (!otp.trim()) return
    setLoading(true)
    try {
      await supervisorEvaluationApi.submit(token, otp, {
        discipline,
        workEffort,
        relations,
        attendanceNote,
        comprehension,
        completionSpeed,
        teamWork,
        programmingLevel,
        engineeringRequirementMet,
        supervisorMajor,
        finalGrade,
        isSuccessful,
        digitalSignature,
      })
      setDoneMessage(
        isSuccessful
          ? "Thank you for your evaluation. The student has been notified and the coordinator will finalize the internship."
          : "Thank you for your evaluation. The student and coordinator have been notified."
      )
      setStage("done")
    } catch {
      toast.error("Failed to submit evaluation. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const canSubmit =
    discipline > 0 &&
    workEffort > 0 &&
    relations > 0 &&
    comprehension > 0 &&
    completionSpeed > 0 &&
    teamWork > 0 &&
    programmingLevel > 0 &&
    engineeringRequirementMet &&
    supervisorMajor.trim() &&
    finalGrade > 0 &&
    digitalSignature.trim()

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
      <Card className="w-full max-w-2xl">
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

        {stage === "form" && details && (
          <>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/15">
                  <BuildingIcon className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <CardTitle>Evaluate Internship</CardTitle>
                  <CardDescription>
                    {details.studentFirstName} {details.studentLastName} — {details.companyName}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <Separator />
            <CardContent className="pt-5 space-y-6">
              <div className="grid grid-cols-2 gap-3">
                <InfoRow label="Student" value={"${details.studentFirstName} ${details.studentLastName}"} />
                <InfoRow label="Company" value={details.companyName} />
                <InfoRow label="Start Date" value={details.startDate} />
                <InfoRow label="End Date" value={details.endDate} />
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-semibold">Section A: General Behavior</h3>
                <div className="grid grid-cols-3 gap-4">
                  <RatingInput label="Discipline" value={discipline} onChange={setDiscipline} />
                  <RatingInput label="Work Effort" value={workEffort} onChange={setWorkEffort} />
                  <RatingInput label="Relations" value={relations} onChange={setRelations} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="attendanceNote">Attendance Note (optional)</Label>
                  <Textarea
                    id="attendanceNote"
                    placeholder="Any notes about the student's attendance..."
                    value={attendanceNote}
                    onChange={(e) => setAttendanceNote(e.target.value)}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-semibold">Section B: Technical Performance</h3>
                <div className="grid grid-cols-4 gap-4">
                  <RatingInput label="Comprehension" value={comprehension} onChange={setComprehension} />
                  <RatingInput label="Completion Speed" value={completionSpeed} onChange={setCompletionSpeed} />
                  <RatingInput label="Team Work" value={teamWork} onChange={setTeamWork} />
                  <RatingInput label="Programming" value={programmingLevel} onChange={setProgrammingLevel} />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-semibold">Section C: Final Assessment</h3>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="engineeringRequirementMet"
                    checked={engineeringRequirementMet}
                    onChange={(e) => setEngineeringRequirementMet(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="engineeringRequirementMet" className="font-normal">
                    I confirm that I have an engineering background (Computer Engineering or Electrical Electronics Engineering)
                  </Label>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supervisorMajor">Your Major</Label>
                  <Input
                    id="supervisorMajor"
                    placeholder="e.g., Computer Engineering"
                    value={supervisorMajor}
                    onChange={(e) => setSupervisorMajor(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="finalGrade">Final Grade (0-100)</Label>
                  <Input
                    id="finalGrade"
                    type="number"
                    min={0}
                    max={100}
                    placeholder="0-100"
                    value={finalGrade || ""}
                    onChange={(e) => setFinalGrade(Number(e.target.value))}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isSuccessful"
                    checked={isSuccessful}
                    onChange={(e) => setIsSuccessful(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="isSuccessful" className="font-normal">
                    This internship was successful
                  </Label>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="digitalSignature">Digital Signature (type your full name)</Label>
                  <Input
                    id="digitalSignature"
                    placeholder="Your full name as digital signature"
                    value={digitalSignature}
                    onChange={(e) => setDigitalSignature(e.target.value)}
                  />
                </div>
              </div>

              <Separator />

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button className="flex-1" onClick={handleSubmit} disabled={!canSubmit || loading}>
                  <CheckCircle2Icon className="mr-2 h-4 w-4" />
                  {loading ? "Submitting..." : "Submit Evaluation"}
                </Button>
                <Button variant="outline" onClick={() => setStage("otp")} disabled={loading} className="flex-1">
                  Back
                </Button>
              </div>
            </CardContent>
          </>
        )}

        {stage === "done" && (
          <>
            <CardHeader>
              <CardTitle>Thank You</CardTitle>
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