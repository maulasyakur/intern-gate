import { api } from "@/lib/api"

type RegisterRequest = {
  firstName: string
  lastName: string
  email: string
  password: string
}

type AuthResponse = {
  accessToken: string
  refreshToken: string
  role: string
  mustChangePassword: boolean
}

type LoginRequest = {
  email: string
  password: string
}

export interface User {
  id: string
  username: string
  email: string
  role: string
}

export const authApi = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/register", data)
    if (response.data.accessToken) {
      localStorage.setItem("accessToken", response.data.accessToken)
      localStorage.setItem("refreshToken", response.data.refreshToken)
    }
    return response.data
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/login", data)
    if (response.data.accessToken) {
      localStorage.setItem("accessToken", response.data.accessToken)
      localStorage.setItem("refreshToken", response.data.refreshToken)
    }
    return response.data
  },

  refresh: async (): Promise<AuthResponse> => {
    const refreshToken = localStorage.getItem("refreshToken")
    if (!refreshToken) {
      throw new Error("No refresh token available")
    }

    const response = await api.post<AuthResponse>("/auth/refresh-token", { refreshToken })
    if (response.data.accessToken) {
      localStorage.setItem("accessToken", response.data.accessToken)
      localStorage.setItem("refreshToken", response.data.refreshToken)
    }
    return response.data
  },

  validate: async (): Promise<{ valid: boolean; user?: User }> => {
    const token = authUtils.getAccessToken()
    if (!token) {
      return { valid: false }
    }

    return {
      valid: true,
      user: {
        id: "temp-id",
        username: "temp-user",
        email: "temp@email.com",
        role: "STUDENT",
      },
    }
  },
}

export const authUtils = {
  logout: () => {
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
  },

  getAccessToken: () => {
    return localStorage.getItem("accessToken")
  },

  getRefreshToken: () => {
    return localStorage.getItem("refreshToken")
  },

  isAuthenticated: () => {
    return !!localStorage.getItem("accessToken")
  },
}