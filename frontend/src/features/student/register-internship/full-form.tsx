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
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Textarea } from "@/components/ui/textarea"
import { useForm } from "@tanstack/react-form"
import {
  AlertCircleIcon,
  Briefcase,
  Calendar,
  File,
  ShieldAlertIcon,
} from "lucide-react"
import { z } from "zod"

const companyInfoSchema = z.object({
  companyName: z.string(
    "Please enter the name of the company that you will do your internship in."
  ),
  companyAddress: z.string("Please enter the address of the company."),
  role: z.string("Please enter your role as an intern."),
  supervisorEmail: z.email("Please enter your supervisor's email"),
})

const internshipDatesSchema = z.object({
  startDate: z.string("Please enter the start date of your internship."),
  endDate: z.string("Please enter the end date of your internhsip."),
})

const declarationCommitmentDocSchema = z.object({
  pdfFile: z
    .file("Please upload your Declaration & Commitment Document.")
    .mime("application.pdf")
    .max(5 * 1024 * 1024, "Maximum file size is 5MB"),
})

const schema = z.object({
  companyInfo: companyInfoSchema,
  internshipDates: internshipDatesSchema,
  declarationCommitmentDoc: declarationCommitmentDocSchema,
})

export default function InternshipRegisterForm() {
  const form = useForm({
    defaultValues: {
      companyInfo: {
        companyName: "",
        companyAddress: "",
        role: "",
        supervisorEmail: "",
      },
      internshipDates: {
        startDate: "",
        endDate: "",
      },
      declarationCommitmentDoc: {
        pdfFile: null,
      },
    },
    validators: {
      onSubmit: schema,
    },
    onSubmit: async ({ value }) => {
      console.log(value)
    },
  })

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
        className="space-y-4"
      >
        {/* Company Information */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-4">
            <Briefcase />
            <div>
              <CardTitle>Company Information</CardTitle>
              <CardDescription>
                Details of the company where the internship will take place{" "}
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
                      <FieldLabel htmlFor={field.name}>Company Name</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="e.g EvilCorp Inc"
                        autoComplete="off"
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
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  )
                }}
              </form.Field>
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
                      />
                      <FieldDescription>
                        {" "}
                        Must be an official company domain email. The
                        coordinator's approval email and token link will be sent
                        here.{" "}
                      </FieldDescription>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  )
                }}
              </form.Field>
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
              <form.Field name="internshipDates.startDate">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Start Date</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        type="date"
                        autoComplete="off"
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
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        type="date"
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
                  <ItemTitle>Important</ItemTitle>
                  <ItemDescription>
                    Internship periods cannot overlap with active fall or spring
                    semesters. The minimum duration is 20 working days. Public
                    holidays within the range are excluded from the count
                    automatically.
                  </ItemDescription>
                </ItemContent>
              </Item>
            </FieldGroup>
          </CardContent>
        </Card>

        {/* Commitment Document */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-4">
            <File />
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
              <form.Field name="internshipDates.startDate">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Start Date</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        type="date"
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
                    The Declaration & Commitment document is primarily processed
                    by the department secretariat. You may upload a copy here as
                    a reference, but this is not required to submit your
                    application.
                  </ItemDescription>
                </ItemContent>
              </Item>
            </FieldGroup>
          </CardContent>
        </Card>
      </form>
    </>
  )
}
