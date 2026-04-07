import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { PasswordInput } from "@/components/ui/password-input"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/features/auth/auth-context"
import { useForm } from "@tanstack/react-form"
import { useNavigate, useSearch } from "@tanstack/react-router"
import { MailIcon } from "lucide-react"
import { toast } from "sonner"
import { z } from "zod"

const schema = z.object({
  email: z
    .email("Please enter a valid email address")
    .regex(
      /^[a-zA-Z0-9._%+-]+@cs\.hacettepe\.edu\.tr$/,
      "Email must be a valid @cs.hacettepe.edu.tr address"
    ),
  password: z.string("Password is required").min(1, "Password cannot be empty"),
})

export default function LoginForm() {
  const auth = useAuth()
  const navigate = useNavigate()
  const redirect = useSearch({
    from: "/auth/login",
    select: (search) => search.redirect,
  })

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: schema,
    },
    onSubmit: async ({ value }) => {
      try {
        await auth.login(value.email, value.password)
        toast.success("Login successful!")
        navigate({ to: redirect })
      } catch (error: any) {
        console.error("Login failed:", error)
        toast.error(
          error.response?.data?.message || "Login failed. Please try again."
        )
      }
    },
  })

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <FieldGroup>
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
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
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
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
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
                  {isSubmitting ? <Spinner /> : "Login"}
                </Button>
              )
            }}
          </form.Subscribe>
        </FieldGroup>
      </form>
    </div>
  )
}
