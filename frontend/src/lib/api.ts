import createClient, { type Middleware } from 'openapi-fetch'
import type { paths } from '../types/api-typegen'
import { useAuthStore } from '@/stores/auth-store'

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080/'

export const $api = createClient<paths>({ baseUrl: BACKEND_URL })

let refreshPromise: Promise<string> | null = null

const middleware: Middleware = {
  async onRequest({ request, schemaPath }) {
    if (schemaPath === '/api/v1/auth/refresh-token') return request
    if (schemaPath === '/api/v1/auth/login') return request
    if (schemaPath === '/api/v1/auth/register') return request
    if (schemaPath === '/api/v1/auth/forgot-password') return request
    if (schemaPath === '/api/v1/auth/reset-password') return request

    const {
      auth: { accessToken, refreshToken, setAccessToken },
    } = useAuthStore.getState()

    if (!accessToken) {
      if (!refreshPromise) {
        const authClient = createClient<paths>({ baseUrl: BACKEND_URL })
        refreshPromise = authClient
          .POST('/api/v1/auth/refresh-token', { body: { refreshToken } })
          .then(({ data: authRes, error }) => {
            refreshPromise = null
            if (error || !authRes?.accessToken) throw new Error('Unauthorized')
            setAccessToken(authRes.accessToken)
            return authRes.accessToken
          })
          .catch((e) => {
            refreshPromise = null
            throw e
          })
      }
      const newToken = await refreshPromise
      request.headers.set('Authorization', `Bearer ${newToken}`)
    } else {
      request.headers.set('Authorization', `Bearer ${accessToken}`)
    }

    return request
  },
}

$api.use(middleware)
