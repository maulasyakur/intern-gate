import { useEffect, useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useForm } from "@tanstack/react-form"
import { z } from "zod"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Field, FieldError } from "@/components/ui/field"
import { FileUpload } from "@/components/file-upload"
import { CheckIcon, FileTextIcon, CheckCircle2Icon } from "lucide-react"
import { registrationsApi, type RegistrationResponse } from "@/features/registrations-api"
import { reportsApi } from "@/features/reports-api"
import { toast } from "sonner"

export const Route = createFileRoute("/_authenticated/student/my-internships")({
  component: MyApplicationPage,
})

type StageStatus = "completed" | "active" | "upcoming"

interface Stage {
  number: number
  label: string
  status: StageStatus
}

const SUBMISSION_REQUIREMENTS = [
  {
    text: (
      <span>
        File format must be <strong>PDF only</strong> — no other formats accepted
      </span>
    ),
  },
  {
    text: (
      <span>
        Maximum file size: <strong>10 MB</strong>
      </span>
    ),
  },
  {
    text: (
      <span>
        Report must be written in <strong>English</strong>
      </span>
    ),
  },
  {
    text: (
      <span>
        Report must be <strong>personal</strong> — the same report cannot be submitted by more than one student
      </span>
    ),
  },
  {
    text: (
      <span>
        You must be <strong>enrolled in BBM325</strong> this semester to submit
      </span>
    ),
  },
]

const reportSchema = z
  .object({
    reportFile: z
      .file("Please upload your internship report.")
      .mime("application/pdf", "Only PDF files are accepted.")
      .max(10 * 1024 * 1024, "Maximum file size is 10 MB.")
      .nullable(),
  })
  .superRefine((data, ctx) => {
    if (!data.reportFile) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please upload your internship report.",
        path: ["reportFile"],
      })
    }
  })

function getStages(status: string): Stage[] {
  const statusMap: Record<string, number> = {
    PENDING: 1,
    APPROVED: 1,
    AWAITING_SUPERVISOR: 2,
    ACTIVE: 3,
    REPORT_SUBMITTED: 4,
    REVISION_REQUIRED: 1,
    REJECTED: 1,
    SUPERVISOR_REJECTED: 2,
  }
  const activeStep = statusMap[status] ?? 1
  return [
    { number: 1, label: "Applied", status: activeStep > 1 ? "completed" : activeStep === 1 ? "active" : "upcoming" },
    { number: 2, label: "Coord. Approved", status: activeStep > 2 ? "completed" : activeStep === 2 ? "active" : "upcoming" },
    { number: 3, label: "Supervisor Confirmed", status: activeStep > 3 ? "completed" : activeStep === 3 ? "active" : "upcoming" },
    { number: 4, label: "Submit Report", status: activeStep > 4 ? "completed" : activeStep === 4 ? "active" : "upcoming" },
    { number: 5, label: "Finalised", status: activeStep >= 5 ? "completed" : "upcoming" },
  ]
}

function Stepper({ stages }: { stages: Stage[] }) {
  return (
    <div className="w-full px-2">
      <div className="relative flex items-center justify-between">
        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-muted" />
        <div
          className="absolute top-1/2 left-0 h-[2px] -translate-y-1/2 bg-secondary transition-all duration-500"
          style={{
            width: `${(stages.filter((s) => s.status === "completed").length / (stages.length - 1)) * 100}%`,
          }}
        />
        {stages.map((stage) => (
          <div key={stage.number} className="relative z-10">
            {stage.status === "completed" ? (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary">
                <CheckIcon className="h-3.5 w-3.5 text-secondary-foreground" strokeWidth={3} />
              </div>
            ) : stage.status === "active" ? (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {stage.number}
              </div>
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-muted-foreground/30 text-xs font-medium text-muted-foreground">
                {stage.number}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between">
        {stages.map((stage) => (
          <div key={stage.number} className="flex w-14 flex-col items-center text-center">
            <span
              className={`text-[10px] leading-tight font-medium ${
                stage.status === "active"
                  ? "text-primary"
                  : stage.status === "completed"
                    ? "text-secondary"
                    : "text-muted-foreground"
              }`}
            >
              {stage.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-muted/60 p-3">
      <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
        {label}
      </span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  )
}

function RegistrationCard({
  registration,
  onReportSubmitted,
}: {
  registration: RegistrationResponse
  onReportSubmitted: (id: number) => void
}) {
  const stages = getStages(registration.status)
  const form = useForm({
    defaultValues: { reportFile: null as File | null },
    validators: { onSubmit: reportSchema },
    onSubmit: async ({ value }) => {
      try {
        await reportsApi.submit(registration.id, value.reportFile!)
        toast.success("Report submitted successfully.")
        onReportSubmitted(registration.id)
      } catch {
        toast.error("Failed to submit report. Please try again.")
      }
    },
  })

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary/15">
            <FileTextIcon className="h-4 w-4 text-secondary" />
          </div>
          <div>
            <CardTitle className="text-base">{registration.companyName}</CardTitle>
            <CardDescription className="text-xs">
              {registration.startDate} → {registration.endDate}
            </CardDescription>
          </div>
        </div>
        <Badge className="border-0 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400">
          • {registration.status}
        </Badge>
      </CardHeader>

      <Separator />

      <CardContent className="pt-5">
        <Stepper stages={stages} />
      </CardContent>

      <Separator />

      <CardContent className="pt-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <InfoCell label="Company" value={registration.companyName} />
          <InfoCell label="Company Address" value={registration.companyAddress} />
          <InfoCell label="Start Date" value={registration.startDate} />
          <InfoCell label="End Date" value={registration.endDate} />
          <InfoCell label="Supervisor Email" value={registration.supervisorEmail} />
          {registration.coordinatorFeedback && (
            <InfoCell label="Coordinator Feedback" value={registration.coordinatorFeedback} />
          )}
          {registration.supervisorFeedback && (
            <InfoCell label="Supervisor Feedback" value={registration.supervisorFeedback} />
          )}
        </div>
      </CardContent>

      {registration.status === "ACTIVE" && (
        <div className="mx-6 mb-6 overflow-hidden rounded-xl border border-primary/20">
          <div className="flex items-center justify-between bg-primary/8 px-5 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15">
                <FileTextIcon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-primary">Submit Internship Report</p>
                <p className="text-xs text-primary/60">Upload your PDF report</p>
              </div>
            </div>
            <Badge className="border-0 bg-primary/10 text-primary hover:bg-primary/20">• Action required</Badge>
          </div>
          <div className="space-y-5 p-5">
            <div className="rounded-lg border border-accent/30 bg-accent/8 p-4">
              <p className="mb-2.5 text-[10px] font-bold tracking-widest text-accent uppercase">Submission Requirements</p>
              <ul className="space-y-1.5">
                {SUBMISSION_REQUIREMENTS.map((req, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-foreground/80">
                    <CheckCircle2Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    <span>{req.text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <form
              onSubmit={(e) => { e.preventDefault(); form.handleSubmit() }}
              className="space-y-4"
            >
              <form.Field name="reportFile">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FileUpload
                        id={field.name}
                        name={field.name}
                        onChange={(file) => field.handleChange(file || null)}
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                        accept="application/pdf"
                        maxSizeLabel="Max 10 MB"
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
                {([canSubmit, isSubmitting]) => (
                  <Button type="submit" disabled={!canSubmit || isSubmitting} className="w-full">
                    {isSubmitting ? "Submitting..." : "Submit Report"}
                  </Button>
                )}
              </form.Subscribe>
            </form>
          </div>
        </div>
      )}
    </Card>
  )
}

function MyApplicationPage() {
  const [registrations, setRegistrations] = useState<RegistrationResponse[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    registrationsApi.getMyRegistrations()
      .then(setRegistrations)
      .catch(() => toast.error("Failed to load registrations."))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="m-4 space-y-4 md:m-10">
      <div>
        <h1 className="text-2xl font-bold">My Internships</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View your active internship details, track progress, and submit your report when ready.
        </p>
      </div>
      {registrations.length === 0 ? (
        <p className="text-muted-foreground">No registrations yet.</p>
      ) : (
        registrations.map((r) => (
          <RegistrationCard
            key={r.id}
            registration={r}
            onReportSubmitted={(id) =>
              setRegistrations((prev) =>
                prev.map((reg) => reg.id === id ? { ...reg, status: "REPORT_SUBMITTED" } : reg)
              )
            }
          />
        ))
      )}
    </div>
  )
}