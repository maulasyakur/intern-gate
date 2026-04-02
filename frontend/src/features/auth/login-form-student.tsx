import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { MailIcon } from "lucide-react"

export default function LoginFormStudent() {
  return (
    <form>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Institutional Email Address</FieldLabel>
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
          <Button type="submit">Login</Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
