import { api } from "@/lib/api"

// Auth API types
export interface User {
  id: string
  username: string
  email: string
}

export interface RegisterRequest {
  firstName: string
  lastName: string
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  role: string
  mustChangePassword: boolean
  user: User
}

// Auth API functions
export const authApi = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/register", data)
    return response.data
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/login", data)
    // Store the token
    localStorage.setItem("authToken", response.data.token)
    return response.data
  },

  validate: async (): Promise<{ valid: boolean; user?: User }> => {
    const response = await api.get<{ valid: boolean; user?: User }>(
      "/auth/validate"
    )
    return response.data
  },
}

// Utility functions
export const authUtils = {
  logout: () => {
    localStorage.removeItem("authToken")
  },

  getToken: () => {
    return localStorage.getItem("authToken")
  },

  isAuthenticated: () => {
    return !!localStorage.getItem("authToken")
  },
}
