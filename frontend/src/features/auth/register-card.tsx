import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Link, useNavigate } from "@tanstack/react-router"
import z from "zod"
import { useForm } from "@tanstack/react-form"
import { authApi } from "./auth-api"
import { toast } from "sonner"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { PasswordInput } from "@/components/ui/password-input"
import { MailIcon, UserIcon } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"

const schema = z.object({
  email: z
    .email("Please enter a valid email address")
    .regex(
      /^[a-zA-Z0-9._%+-]+@cs\.hacettepe\.edu\.tr$/,
      "Email must be a valid @cs.hacettepe.edu.tr address"
    ),
  password: z
    .string("Password is required")
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter and one number"
    ),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
})

export default function RegisterCard() {
  const navigate = useNavigate()
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
      firstName: "",
      lastName: "",
    },
    validators: {
      onSubmit: schema,
    },
    onSubmit: async ({ value }) => {
      try {
        await authApi.register(value)
        toast.success(
          "Registration successful! Please login with your credentials."
        )
        navigate({ to: "/auth/login" })
      } catch (error: any) {
        console.error("Registration failed:", error)
        toast.error(
          error.response?.data?.message ||
            "Registration failed. Please try again."
        )
      }
    },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Register your account</CardTitle>
        <CardDescription>
          Enter your CS Hacettepe email (@cs.hacettepe.edu.tr) and password to
          register
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <FieldGroup>
            <form.Field name="firstName">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field>
                    <FieldLabel htmlFor={field.name}>First Name</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id={field.name}
                        name={field.name}
                        placeholder="Enter your first name"
                        required
                        value={field.state.value}
                        onChange={(e) => field.setValue(e.target.value)}
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                      />
                      <InputGroupAddon align="inline-start">
                        <UserIcon />
                      </InputGroupAddon>
                    </InputGroup>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            </form.Field>
            <form.Field name="lastName">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Last Name</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id={field.name}
                        name={field.name}
                        placeholder="Enter your last name"
                        required
                        value={field.state.value}
                        onChange={(e) => field.setValue(e.target.value)}
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                      />
                      <InputGroupAddon align="inline-start">
                        <UserIcon />
                      </InputGroupAddon>
                    </InputGroup>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            </form.Field>
            <form.Field name="email">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Email Address</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id={field.name}
                        name={field.name}
                        placeholder="your.email@cs.hacettepe.edu.tr"
                        required
                        value={field.state.value}
                        onChange={(e) => field.setValue(e.target.value)}
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                      />
                      <InputGroupAddon align="inline-start">
                        <MailIcon />
                      </InputGroupAddon>
                    </InputGroup>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            </form.Field>
            <form.Field name="password">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                    <PasswordInput
                      id={field.name}
                      name={field.name}
                      placeholder="Enter your password"
                      required
                      value={field.state.value}
                      onChange={(e) => field.setValue(e.target.value)}
                      onBlur={field.handleBlur}
                      aria-invalid={isInvalid}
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
              {([canSubmit, isSubmitting]) => {
                return (
                  <Button type="submit" disabled={!canSubmit || isSubmitting}>
                    {isSubmitting ? <Spinner /> : "Register"}
                  </Button>
                )
              }}
            </form.Subscribe>
          </FieldGroup>
        </form>
        <p className="mt-4 text-center">
          Already have an account?{" "}
          <Link
            to="/auth/login"
            search={{ redirect: "/" }}
            className="text-primary hover:underline"
          >
            Login
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
