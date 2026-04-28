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

export interface EvaluationFormData {
  // Section A: General Behavior
  discipline: number
  workEffort: number
  relations: number
  attendanceNote: string

  // Section B: Technical Performance
  comprehension: number
  completionSpeed: number
  teamWork: number
  programmingLevel: number

  // Section C: Final Assessment
  engineeringRequirementMet: boolean
  supervisorMajor: string
  finalGrade: number
  isSuccessful: boolean
  digitalSignature: string
}

export const supervisorEvaluationApi = {
  validateToken: async (token: string): Promise<void> => {
    await api.get("/supervisor/evaluation/validate", { params: { token } })
  },

  verify: async (token: string, otp: string): Promise<SupervisorRegistrationDetails> => {
    const { data } = await api.post("/supervisor/evaluation/verify", { token, otp })
    return data
  },

  submit: async (
    token: string,
    otp: string,
    form: Omit<EvaluationFormData, "discipline" | "workEffort" | "relations" | "attendanceNote" | "comprehension" | "completionSpeed" | "teamWork" | "programmingLevel" | "engineeringRequirementMet" | "supervisorMajor" | "finalGrade" | "isSuccessful" | "digitalSignature"> & {
      discipline: number
      workEffort: number
      relations: number
      attendanceNote: string
      comprehension: number
      completionSpeed: number
      teamWork: number
      programmingLevel: number
      engineeringRequirementMet: boolean
      supervisorMajor: string
      finalGrade: number
      isSuccessful: boolean
      digitalSignature: string
    }
  ): Promise<void> => {
    await api.post("/supervisor/evaluation/submit", { token, otp, ...form })
  },
}