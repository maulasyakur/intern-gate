import { useAuthStore } from '@/stores/auth-store'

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

function getAccessToken(): string {
  return useAuthStore.getState().auth?.accessToken ?? ''
}

export async function getActiveRegistration(): Promise<Registration | null> {
  const accessToken = getAccessToken()
  if (!accessToken) return null

  const res = await fetch('http://localhost:8080/api/v1/registrations/my', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })
  if (!res.ok) return null
  const data = (await res.json()) as Registration[]
  return data.find((r) => r.status === 'ACTIVE') ?? null
}

export async function uploadReport(
  registrationId: number,
  file: File
): Promise<{ success: boolean; error?: string }> {
  const accessToken = getAccessToken()
  if (!accessToken) {
    return { success: false, error: 'Not authenticated' }
  }

  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch(
    `http://localhost:8080/api/v1/reports?registrationId=${registrationId}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: formData,
    }
  )

  if (!res.ok) {
    try {
      const err = (await res.json()) as { message?: string }
      return { success: false, error: err.message ?? 'Upload failed' }
    } catch {
      return { success: false, error: 'Upload failed' }
    }
  }

  return { success: true }
}