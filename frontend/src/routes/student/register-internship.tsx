import CompanyInfoForm from "@/features/student/register-internship/company-info-form"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/student/register-internship")({
  component: RouteComponent,
})

function RouteComponent() {
  return <CompanyInfoForm />
}
