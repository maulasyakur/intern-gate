import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useForm } from "@tanstack/react-form"
import { AlertCircleIcon, Briefcase, Calendar, FileIcon } from "lucide-react"
import { DatePicker } from "@/components/date-picker"
import { FileUpload } from "@/components/file-upload"
import { z } from "zod"
import { registrationsApi, formatDateForApi } from "@/features/registrations-api"
import { toast } from "sonner"
import { useNavigate } from "@tanstack/react-router"

const companyInfoSchema = z.object({
  companyName: z
    .string(
      "Please enter the name of the company that you will do your internship in."
    )
    .min(
      1,
      "Please enter the name of the company that you will do your internship in."
    ),
  companyAddress: z
    .string("Please enter the address of the company.")
    .min(1, "Please enter the address of the company."),
  role: z
    .string("Please enter your role as an intern.")
    .min(1, "Please enter your role as an intern."),
  supervisorEmail: z
    .email("Please enter your supervisor's email")
    .min(1, "Please enter your supervisor's email"),
})

const internshipDatesSchema = z
  .object({
    startDate: z
      .date("Please enter the start date of your internship.")
      .min(1, "Please enter the start date of your internship."),
    endDate: z
      .date("Please enter the end date of your internhsip.")
      .min(1, "Please enter the end date of your internhsip."),
  })
  .refine((field) => field.endDate > field.startDate, {
    message: "End date must be after start date",
  })

const declarationCommitmentDocSchema = z.object({
  pdfFile: z
    .file("Please upload your Declaration & Commitment Document.")
    .mime("application/pdf")
    .max(5 * 1024 * 1024, "Maximum file size is 5MB")
    .min(1, "Please upload your Declaration & Commitment Document.")
    .nullable(),
})

const schema = z.object({
  companyInfo: companyInfoSchema,
  internshipDates: internshipDatesSchema,
  declarationCommitmentDoc: declarationCommitmentDocSchema,
})

export default function InternshipRegisterFormBBM325() {
  const navigate = useNavigate()
  
  const form = useForm({
    defaultValues: {
      companyInfo: {
        companyName: "",
        companyAddress: "",
        role: "",
        supervisorEmail: "",
      },
      internshipDates: {
        startDate: new Date(),
        endDate: new Date(),
      },
      declarationCommitmentDoc: {
        pdfFile: null as File | null,
      },
    },
    validators: {
      onSubmit: schema,
    },
    onSubmit: async ({ value }) => {
       try {
        await registrationsApi.submit({
          companyName: value.companyInfo.companyName,
          companyAddress: value.companyInfo.companyAddress,
          supervisorEmail: value.companyInfo.supervisorEmail,
          startDate: formatDateForApi(value.internshipDates.startDate),
          endDate: formatDateForApi(value.internshipDates.endDate),
        })
        toast.success("Internship registration submitted successfully.")
        navigate({ to: "/student/my-internships" })
      } catch (err: any) {
        const msg = err?.response?.data?.message ?? "Submission failed. Please check your details."
        toast.error(msg)
      }
    },
  })

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <div className="m-4 space-y-4 md:m-10">
          {/* Company Information */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <Briefcase />
              <div>
                <CardTitle>Company Information</CardTitle>
                <CardDescription>
                  Details of the company where the internship will take
                  place{" "}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <form.Field name="companyInfo.companyName">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>
                          Company Name
                        </FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                          placeholder="e.g EvilCorp Inc"
                          autoComplete="off"
                          required
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    )
                  }}
                </form.Field>
                <form.Field name="companyInfo.companyAddress">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>
                          Company Address
                        </FieldLabel>
                        <Textarea
                          id={field.name}
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                          placeholder="e.g Üniversiteler, Hacettepe Beytepe Kampüsü No:21, 06800 Çankaya/Ankara"
                          autoComplete="off"
                          required
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    )
                  }}
                </form.Field>
                <FieldGroup className="md:grid md:grid-cols-2">
                  <form.Field name="companyInfo.role">
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>
                            Department/Role
                          </FieldLabel>
                          <Input
                            id={field.name}
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                            placeholder="e.g Frontend Developer"
                            autoComplete="off"
                            required
                          />
                          <FieldDescription>
                            Enter your role as an intern in the company
                          </FieldDescription>
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      )
                    }}
                  </form.Field>
                  <form.Field name="companyInfo.supervisorEmail">
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>
                            Supervisor Email
                          </FieldLabel>
                          <Input
                            id={field.name}
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                            placeholder="e.g bartu@evilcorp.com"
                            autoComplete="off"
                            required
                          />
                          <FieldDescription>
                            {" "}
                            Must be an official company domain email. The
                            coordinator's approval email and token link will be
                            sent here.{" "}
                          </FieldDescription>
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      )
                    }}
                  </form.Field>
                </FieldGroup>
              </FieldGroup>
            </CardContent>
          </Card>

          {/* Internship Dates */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <Calendar />
              <div>
                <CardTitle>Internship Dates</CardTitle>
                <CardDescription>
                  Proposed start and end dates — public holidays are excluded
                  automatically
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <FieldGroup className="md:grid md:grid-cols-2">
                  <form.Field name="internshipDates.startDate">
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>
                            Start Date
                          </FieldLabel>
                          <DatePicker
                            name={field.name}
                            value={field.state.value}
                            onChange={(value) =>
                              field.handleChange(value || new Date())
                            }
                            placeholder="Select start date"
                            buttonClassName="w-full"
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      )
                    }}
                  </form.Field>
                  <form.Field name="internshipDates.endDate">
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>End Date</FieldLabel>
                          <DatePicker
                            name={field.name}
                            value={field.state.value}
                            onChange={(value) =>
                              field.handleChange(value || new Date())
                            }
                            placeholder="Select end date"
                            buttonClassName="w-full"
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      )
                    }}
                  </form.Field>
                </FieldGroup>
                <Item variant="muted">
                  <ItemMedia variant="icon">
                    <AlertCircleIcon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>Important</ItemTitle>
                    <ItemDescription>
                      Internship periods cannot overlap with active fall or
                      spring semesters. The minimum duration is 20 working days.
                      Public holidays within the range are excluded from the
                      count automatically.
                    </ItemDescription>
                  </ItemContent>
                </Item>
              </FieldGroup>
            </CardContent>
          </Card>

          {/* Commitment Document */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <FileIcon />
              <div>
                <CardTitle>Declaration & Commitment Document</CardTitle>
                <CardDescription>
                  Insurance documentation — typically handled by the department
                  secretariat
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <form.Field name="declarationCommitmentDoc.pdfFile">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>
                          Upload File
                        </FieldLabel>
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
                <Item variant="muted">
                  <ItemMedia variant="icon">
                    <AlertCircleIcon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>Handled by the Secretariat</ItemTitle>
                    <ItemDescription>
                      The Declaration & Commitment document is primarily
                      processed by the department secretariat. You may upload a
                      copy here as a reference, but this is not required to
                      submit your application.
                    </ItemDescription>
                  </ItemContent>
                </Item>
              </FieldGroup>
            </CardContent>
          </Card>
        </div>

        <div className="sticky bottom-0 left-0 flex justify-end border-t-2 bg-background py-2">
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
          >
            {([canSubmit, isSubmitting]) => {
              return (
                <Button
                  type="submit"
                  disabled={!canSubmit || isSubmitting}
                  size={"lg"}
                >
                  {isSubmitting ? <Spinner /> : "Register"}
                </Button>
              )
            }}
          </form.Subscribe>
        </div>
      </form>
    </>
  )
}
