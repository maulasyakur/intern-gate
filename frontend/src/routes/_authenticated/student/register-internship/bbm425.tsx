import InternshipRegisterFormBBM425 from "@/features/student/register-internship/full-form-bbm425"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_authenticated/student/register-internship/bbm425")({
  component: RouteComponent,
})

function RouteComponent() {
  return <InternshipRegisterFormBBM425 />
}
