import { $api } from '@/lib/api'

export interface Registration {
  id: number
  companyName: string
  companyAddress: string
  supervisorEmail: string
  startDate: string
  endDate: string
  status: string
  internshipType?: string
}

export async function getActiveRegistration(): Promise<Registration | null> {
  const { data, error } = await $api.GET('/api/v1/registrations/my')
  if (error || !data) return null

  const registrations = data as Registration[]
  return registrations.find((r) => r.status === 'ACTIVE') ?? null
}

export async function uploadReport(
  registrationId: number,
  file: File
): Promise<{ success: boolean; error?: string }> {
  const formData = new FormData()
  formData.append('file', file)

  const { error } = await $api.POST('/api/v1/reports', {
    body: formData as unknown as { file: string },
    params: { query: { registrationId } },
  })

  if (error) {
    const msg = (error as { message?: string })?.message ?? 'Failed to upload report'
    return { success: false, error: msg }
  }

  return { success: true }
}