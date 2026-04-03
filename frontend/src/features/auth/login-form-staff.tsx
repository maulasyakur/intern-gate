import { Button } from "@/components/ui/button"
import { CardDescription } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Item, ItemContent, ItemMedia } from "@/components/ui/item"
import { PasswordInput } from "@/components/ui/password-input"
import { AlertCircleIcon, LockIcon, MailIcon } from "lucide-react"

export default function LoginFormStaff() {
  return (
    <div className="mt-6 space-y-6">
      <form>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">Email Address</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="email"
                name="email"
                placeholder="b21000001@cs.hacettepe.edu.tr"
              />
              <InputGroupAddon align="inline-start">
                <MailIcon />
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <PasswordInput
              id="password"
              name="password"
              placeholder="Enter your password"
            />
          </Field>
          <Field>
            <Button type="submit">Login</Button>
          </Field>
        </FieldGroup>
      </form>
    </div>
  )
}
