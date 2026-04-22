import { api } from "@/lib/api"

export interface SupervisorRegistrationDetails {
  id: number
  studentFirstName: string
  studentLastName: string
  companyName: string
  companyAddress: string
  startDate: string
  endDate: string
  status: string
}

export const supervisorApi = {
  validateToken: async (token: string): Promise<void> => {
    await api.get("/supervisor/validate", { params: { token } })
  },

  verify: async (token: string, otp: string): Promise<SupervisorRegistrationDetails> => {
    const { data } = await api.post("/supervisor/verify", { token, otp })
    return data
  },

  confirm: async (token: string, otp: string): Promise<void> => {
    await api.post("/supervisor/confirm", { token, otp })
  },

  reject: async (token: string, otp: string, feedback: string): Promise<void> => {
    await api.post("/supervisor/reject", { token, otp, feedback })
  },
}
