import createClient from 'openapi-fetch'
import type { paths } from '../types/api-typegen'

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || 'https://localhost:8080/'

export const supervisorApi = createClient<paths>({ baseUrl: BACKEND_URL })
