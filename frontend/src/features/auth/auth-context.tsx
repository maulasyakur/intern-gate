import React, { createContext, useContext, useState, useEffect } from "react"
import { authApi, authUtils, type User } from "./auth-api"
import { redirect } from "@tanstack/react-router"

export interface AuthState {
  isAuthenticated: boolean
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthState | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Restore auth state on app load
  useEffect(() => {
    const validateAuth = async () => {
      if (authUtils.isAuthenticated()) {
        try {
          const { valid, user: validatedUser } = await authApi.validate()
          if (valid && validatedUser) {
            setUser(validatedUser)
            setIsAuthenticated(true)
          } else {
            authUtils.logout()
          }
        } catch {
          authUtils.logout()
        }
      }
      setIsLoading(false)
    }
    validateAuth()
  }, [])

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    )
  }

  const login = async (email: string, password: string) => {
    await authApi.login({ email, password })
    // Create user object from available data
    // TODO: Update when backend provides user details in login response
    const userData: User = {
      id: "temp-id", // TODO: Get actual user ID from backend
      username: email, // Use email as username for now
      email: email,
    }
    setUser(userData)
    setIsAuthenticated(true)
  }

  const logout = () => {
    setUser(null)
    setIsAuthenticated(false)
    authUtils.logout()
    redirect({
      to: "/auth/login",
      search: { redirect: window.location.pathname },
    })
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
