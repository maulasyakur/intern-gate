import { Button } from "@/components/ui/button"
import { CardDescription } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Item, ItemContent, ItemMedia } from "@/components/ui/item"
import { AlertCircleIcon, MailIcon } from "lucide-react"

export default function LoginFormStudent() {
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
    </div>
  )
}
