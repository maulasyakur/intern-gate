import createClient, { type Middleware } from 'openapi-fetch'
import type { paths } from '../types/api-typegen'
import { useAuthStore } from '@/stores/auth-store'

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || 'https://localhost:8080/'

export const $api = createClient<paths>({ baseUrl: BACKEND_URL })

const middleware: Middleware = {
  async onRequest({ request, schemaPath }) {
    if (schemaPath === '/api/v1/auth/refresh-token') return request
    if (schemaPath === '/api/v1/auth/login') return request
    if (schemaPath === '/api/v1/auth/register') return request

    const {
      auth: { accessToken, refreshToken, setAccessToken },
    } = useAuthStore.getState()

    if (!accessToken) {
      const authClient = createClient<paths>({ baseUrl: BACKEND_URL })
      const { data: authRes, error } = await authClient.POST(
        '/api/v1/auth/refresh-token',
        {
          body: { refreshToken: refreshToken },
        }
      )
      if (error || !authRes?.accessToken) {
        throw new Error('Unauthorized')
      }

      setAccessToken(authRes.accessToken)
      request.headers.set('Authorization', `Bearer ${authRes.accessToken}`)
    } else {
      request.headers.set('Authorization', `Bearer ${accessToken}`)
    }

    return request
  },
}

$api.use(middleware)
