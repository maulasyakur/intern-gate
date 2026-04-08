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
import {
  AlertCircleIcon,
  BookOpenIcon,
  Briefcase,
  Calendar,
  FileIcon,
} from "lucide-react"
import { DatePicker } from "@/components/date-picker"
import { FileUpload } from "@/components/file-upload"
import { z } from "zod"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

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

const multidisciplinarySchema = z
  .object({
    option: z.enum(["yes", "no"]).default("yes").nonoptional(),
    pdfFile: z
      .file("Please upload your Declaration & Commitment Document.")
      .mime("application/pdf")
      .max(5 * 1024 * 1024, "Maximum file size is 5MB")
      .nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.option === "yes" && !data.pdfFile) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please upload your Declaration & Commitment Document.",
        path: ["pdfFile"],
      })
    }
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
  multidisciplinary: multidisciplinarySchema,
  declarationCommitmentDoc: declarationCommitmentDocSchema,
})

export default function InternshipRegisterFormBBM425() {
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
      multidisciplinary: {
        option: "yes",
        pdfFile: null as File | null,
      },
      declarationCommitmentDoc: {
        pdfFile: null as File | null,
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

          {/* Multidisciplinary */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <BookOpenIcon />
              <div>
                <CardTitle>Multidisciplinary Internship</CardTitle>
                <CardDescription>
                  Required for BBM425 — must be signed and approved by your
                  academic advisor and coordinator before the internship starts
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <form.Field name="multidisciplinary.option">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel>
                          Is this a multidisciplinary internship?
                        </FieldLabel>
                        <RadioGroup
                          value={field.state.value}
                          onValueChange={(value) => {
                            field.handleChange(value as "yes" | "no")
                            // Clear the file when switching to "no"
                            if (value === "no") {
                              form.setFieldValue(
                                "multidisciplinary.pdfFile",
                                null
                              )
                            }
                          }}
                          className="flex gap-6 pt-1"
                        >
                          <div className="flex items-center gap-2">
                            <RadioGroupItem value="yes" id="multi-yes" />
                            <Label htmlFor="multi-yes">Yes</Label>
                          </div>
                          <div className="flex items-center gap-2">
                            <RadioGroupItem value="no" id="multi-no" />
                            <Label htmlFor="multi-no">No</Label>
                          </div>
                        </RadioGroup>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    )
                  }}
                </form.Field>

                <form.Subscribe
                  selector={(state) => state.values.multidisciplinary.option}
                >
                  {(option) =>
                    option === "yes" && (
                      <form.Field name="multidisciplinary.pdfFile">
                        {(field) => {
                          const isInvalid =
                            field.state.meta.isTouched &&
                            !field.state.meta.isValid
                          return (
                            <Field data-invalid={isInvalid}>
                              <FieldLabel htmlFor={field.name}>
                                Declaration & Commitment Document
                              </FieldLabel>
                              <FileUpload
                                id={field.name}
                                name={field.name}
                                onChange={(file) =>
                                  field.handleChange(file || null)
                                }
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
                    )
                  }
                </form.Subscribe>

                <Item variant="muted">
                  <ItemMedia variant="icon">
                    <AlertCircleIcon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>
                      What is a multidisciplinary internship?
                    </ItemTitle>
                    <ItemDescription>
                      A multidisciplinary internship involves work spanning
                      multiple academic disciplines. If yes, you must upload the
                      required Declaration & Commitment Document signed by your
                      advisor.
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
