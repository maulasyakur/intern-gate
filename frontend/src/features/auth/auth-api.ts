import { api } from "@/lib/api"
import type { components } from "@/types/api"

// Use auto-generated types from OpenAPI spec
type RegisterRequest = components["schemas"]["RegisterRequest"]
type AuthResponse = components["schemas"]["AuthResponse"]
type LoginRequest = components["schemas"]["LoginRequest"]
// type ChangePasswordRequest = components["schemas"]["ChangePasswordRequest"] // TODO: Use when implementing change password

// For now keeping User interface as it's not in the API spec yet
export interface User {
  id: string
  username: string
  email: string
  role: string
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
    if (response.data.token) {
      localStorage.setItem("authToken", response.data.token)
    }
    return response.data
  },

  // TODO: Implement validate endpoint in backend and regenerate types
  // For now, we'll validate auth by checking if token exists and is valid
  validate: async (): Promise<{ valid: boolean; user?: User }> => {
    // Temporary implementation - just check if token exists
    const token = authUtils.getToken()
    if (!token) {
      return { valid: false }
    }

    // TODO: Call actual validate endpoint when implemented
    // For now, assume token is valid if it exists
    return {
      valid: true,
      user: {
        id: "temp-id", // TODO: Get from backend
        username: "temp-user", // TODO: Get from backend
        email: "temp@email.com", // TODO: Get from backend
        role: "STUDENT", // TODO: Get from backend
      },
    }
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
