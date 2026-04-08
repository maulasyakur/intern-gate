import InternshipRegisterFormBBM325 from "@/features/student/register-internship/full-form-bbm325"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/student/register-internship/bbm325")({
  component: RouteComponent,
})

function RouteComponent() {
  return <InternshipRegisterFormBBM325 />
}
