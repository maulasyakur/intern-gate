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

export const Route = createFileRoute("/student/my-internships")({
  component: MyApplicationPage,
})

// ─── Types ────────────────────────────────────────────────────────────────────

type StageStatus = "completed" | "active" | "upcoming"

interface Stage {
  number: number
  label: string
  status: StageStatus
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STAGES: Stage[] = [
  { number: 1, label: "Applied", status: "completed" },
  { number: 2, label: "Coord. Approved", status: "completed" },
  { number: 3, label: "Supervisor Confirmed", status: "completed" },
  { number: 4, label: "Submit Report", status: "active" },
  { number: 5, label: "Finalised", status: "upcoming" },
]

const SUBMISSION_REQUIREMENTS = [
  {
    text: (
      <span>
        File format must be <strong>PDF only</strong> — no other formats
        accepted
      </span>
    ),
  },
  {
    text: (
      <span>
        Maximum file size: <strong>25 MB</strong>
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
        Report must be <strong>personal</strong> — the same report cannot be
        submitted by more than one student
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

// ─── Mock data ────────────────────────────────────────────────────────────────

const internship = {
  course: "BBM325",
  company: "XXXXX A.Ş.",
  departmentRole: "XXXXXXXXXX",
  startDate: "DD/MM/YYYY",
  endDate: "DD/MM/YYYY",
  workingDays: "XX days",
  supervisor: "X*** X***",
  submissionDeadline: "DD/MM/YYYY",
}

// ─── Schema ───────────────────────────────────────────────────────────────────

const reportSchema = z
  .object({
    reportFile: z
      .file("Please upload your internship report.")
      .mime("application/pdf", "Only PDF files are accepted.")
      .max(25 * 1024 * 1024, "Maximum file size is 25 MB.")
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

// ─── StepperStage ─────────────────────────────────────────────────────────────

function Stepper({ stages }: { stages: Stage[] }) {
  return (
    <div className="w-full px-2">
      {/* Indicators + connectors row */}
      <div className="relative flex items-center justify-between">
        {/* Background connector track (full width, sits behind everything) */}
        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-muted" />

        {/* Completed connector (grows based on how many stages are done) */}
        <div
          className="absolute top-1/2 left-0 h-[2px] -translate-y-1/2 bg-secondary transition-all duration-500"
          style={{
            // Stretch from center of first indicator to center of last completed indicator
            width: `${
              (stages.filter((s) => s.status === "completed").length /
                (stages.length - 1)) *
              100
            }%`,
          }}
        />

        {stages.map((stage) => (
          <div key={stage.number} className="relative z-10">
            {stage.status === "completed" ? (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary">
                <CheckIcon
                  className="h-3.5 w-3.5 text-secondary-foreground"
                  strokeWidth={3}
                />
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

      {/* Labels row — separate from the indicator row */}
      <div className="mt-2 flex justify-between">
        {stages.map((stage) => (
          <div
            key={stage.number}
            className="flex w-14 flex-col items-center text-center"
          >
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

// ─── InfoCell ─────────────────────────────────────────────────────────────────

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

// ─── Page ─────────────────────────────────────────────────────────────────────

function MyApplicationPage() {
  const form = useForm({
    defaultValues: {
      reportFile: null as File | null,
    },
    validators: {
      onSubmit: reportSchema,
    },
    onSubmit: async ({ value }) => {
      console.log("Submitting report:", value)
    },
  })

  return (
    <div className="m-4 space-y-4 md:m-10">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold">My Internships</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View your active internship details, track progress, and submit your
          report when ready.
        </p>
      </div>

      {/* ── Active Internship card ──────────────────────────────────────────── */}
      <Card>
        {/* Card header */}
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary/15">
              <FileTextIcon className="h-4 w-4 text-secondary" />
            </div>
            <div>
              <CardTitle className="text-base">Active Internship</CardTitle>
              <CardDescription className="text-xs">
                {internship.course} — Currently in progress
              </CardDescription>
            </div>
          </div>
          <Badge className="border-0 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400">
            • Active
          </Badge>
        </CardHeader>

        <Separator />

        {/* Stepper */}
        <CardContent className="pt-5">
          <Stepper stages={STAGES} />
        </CardContent>

        <Separator />

        {/* Internship detail grid */}
        <CardContent className="pt-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <InfoCell label="Company" value={internship.company} />
            <InfoCell
              label="Department / Role"
              value={internship.departmentRole}
            />
            <InfoCell label="Start Date" value={internship.startDate} />
            <InfoCell label="End Date" value={internship.endDate} />
            <InfoCell label="Working Days" value={internship.workingDays} />
            <InfoCell label="Supervisor" value={internship.supervisor} />
          </div>
        </CardContent>

        {/* ── Submit Report section ─────────────────────────────────────────── */}
        <div className="mx-6 mb-6 overflow-hidden rounded-xl border border-primary/20">
          {/* Section header */}
          <div className="flex items-center justify-between bg-primary/8 px-5 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15">
                <FileTextIcon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-primary">
                  Submit Internship Report
                </p>
                <p className="text-xs text-primary/60">
                  Click to open the report submission form
                </p>
              </div>
            </div>
            <Badge className="border-0 bg-primary/10 text-primary hover:bg-primary/20">
              • Action required
            </Badge>
          </div>

          <div className="space-y-5 p-5">
            {/* Deadline notice */}
            <div>
              <p className="text-sm font-semibold">
                Submission deadline:{" "}
                <span className="text-primary">
                  {internship.submissionDeadline}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Reports must be submitted no later than 1 month after the start
                of the following course period. Late submissions will not be
                accepted.
              </p>
            </div>

            {/* Requirements box */}
            <div className="rounded-lg border border-accent/30 bg-accent/8 p-4">
              <p className="mb-2.5 text-[10px] font-bold tracking-widest text-accent uppercase dark:text-accent">
                Submission Requirements
              </p>
              <ul className="space-y-1.5">
                {SUBMISSION_REQUIREMENTS.map((req, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-foreground/80"
                  >
                    <CheckCircle2Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    <span>{req.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Upload form */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                form.handleSubmit()
              }}
              className="space-y-4"
            >
              <form.Field name="reportFile">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FileUpload
                        id={field.name}
                        name={field.name}
                        onChange={(file) => field.handleChange(file || null)}
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                        accept="application/pdf"
                        autoComplete="off"
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Subscribe
                selector={(state) => [state.canSubmit, state.isSubmitting]}
              >
                {([canSubmit, isSubmitting]) => (
                  <div className="space-y-1.5">
                    <Button
                      type="submit"
                      disabled={!canSubmit || isSubmitting}
                      className="w-full"
                    >
                      {isSubmitting ? "Submitting..." : "Submit Report"}
                    </Button>
                    <p className="text-center text-[11px] text-muted-foreground">
                      Once submitted, replacing your report requires coordinator
                      approval.
                    </p>
                  </div>
                )}
              </form.Subscribe>
            </form>
          </div>
        </div>
      </Card>
    </div>
  )
}
