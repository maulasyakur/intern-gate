import { useForm } from "@tanstack/react-form"
import { z } from "zod"

const schema = z.object({
  companyName: z.string(
    "Please enter the name of the company that you will do your internship in."
  ),
  companyAddress: z.string("Please enter the address of the company."),
  role: z.string("Please enter your role as an intern."),
  supervisorEmail: z.email("Please enter your supervisor's email"),
})

export default function RegisterInternshipFormContext() {
  const form = useForm({
    defaultValues: {
      companyName: "",
      companyAddress: "",
      role: "",
      supervisorEmail: "",
    },
    validators: {
      onSubmit: schema,
    },
    onSubmit: async ({ value }) => {
      console.log(value)
    },
  })

  return form
}
