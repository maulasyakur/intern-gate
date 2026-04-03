import { Button } from "@/components/ui/button"
import { CardDescription } from "@/components/ui/card"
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
import { Item, ItemContent, ItemMedia } from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"
import { useForm } from "@tanstack/react-form"
import { AlertCircleIcon, MailIcon } from "lucide-react"
import { z } from "zod"

const schema = z.object({
  email: z.email("Please enter a valid email address"),
})

export default function LoginFormStudent() {
  const form = useForm({
    defaultValues: {
      email: "",
    },
    validators: {
      onSubmit: schema,
    },
    onSubmit: ({ value }) => {
      console.log(value)
    },
  })
  return (
    <div className="mt-6 space-y-6">
      <CardDescription>
        <Item variant="muted">
          <ItemMedia variant="icon">
            <AlertCircleIcon />
          </ItemMedia>
          <ItemContent>
            Students log in using their cs.hacettepe.edu.tr institutional email.
            No password required — a one-time login link is sent to your inbox
            each time.
          </ItemContent>
        </Item>
      </CardDescription>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field
            name="email"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field>
                  <FieldLabel htmlFor={field.name}>
                    Institutional Email Address
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id={field.name}
                      name={field.name}
                      placeholder="b21000001@cs.hacettepe.edu.tr"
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
          />
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
            children={([canSubmit, isSubmitting]) => (
              <Button type="submit" disabled={!canSubmit || isSubmitting}>
                {isSubmitting ? <Spinner /> : "Login"}
              </Button>
            )}
          />
        </FieldGroup>
      </form>
    </div>
  )
}
