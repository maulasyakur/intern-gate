import { api } from "@/lib/api"
import { format } from "date-fns"

export interface SubmitRegistrationPayload {
  companyName: string
  companyAddress: string
  supervisorEmail: string
  startDate: string
  endDate: string
}

export interface RegistrationResponse {
  id: number
  companyName: string
  companyAddress: string
  supervisorEmail: string
  startDate: string
  endDate: string
  status: string
  coordinatorFeedback: string | null
  createdAt: string
}

export const registrationsApi = {
  submit: async (payload: SubmitRegistrationPayload): Promise<RegistrationResponse> => {
    const res = await api.post("/registrations", payload)
    return res.data
  },

  getMyRegistrations: async (): Promise<RegistrationResponse[]> => {
    const res = await api.get("/registrations/my")
    return res.data
  },

  withdraw: async (id: number): Promise<void> => {
    await api.delete(`/registrations/${id}`)
  },
}

export function formatDateForApi(date: Date): string {
  return format(date, "yyyy-MM-dd")
}