import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: 'IDEA_OWNER' | 'DEVELOPER'
  avatarUrl: string | null
}

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  isLoading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, role: 'IDEA_OWNER' | 'DEVELOPER') => Promise<void>
  logout: () => Promise<void>
  setTokenFromOAuth: (token: string) => Promise<void>
  clearError: () => void
}

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const res = await fetch(`${API}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email, password }),
          })
          const data = await res.json()
          if (!res.ok) throw new Error(data.error || 'Login failed')
          set({ user: data.user, accessToken: data.accessToken, isLoading: false })
        } catch (err: any) {
          set({ error: err.message, isLoading: false })
        }
      },

      register: async (name, email, password, role) => {
        set({ isLoading: true, error: null })
        try {
          const res = await fetch(`${API}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name, email, password, role }),
          })
          const data = await res.json()
          if (!res.ok) throw new Error(data.error || 'Registration failed')
          set({ user: data.user, accessToken: data.accessToken, isLoading: false })
        } catch (err: any) {
          set({ error: err.message, isLoading: false })
        }
      },

      logout: async () => {
        const { accessToken } = get()
        await fetch(`${API}/api/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}` },
          credentials: 'include',
        }).catch(() => {})
        set({ user: null, accessToken: null })
      },

      setTokenFromOAuth: async (token: string) => {
        set({ accessToken: token, isLoading: true })
        try {
          const res = await fetch(`${API}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          const data = await res.json()
          if (!res.ok) throw new Error('Failed to get user')
          set({ user: data.user, isLoading: false })
        } catch (err: any) {
          set({ error: err.message, isLoading: false, accessToken: null })
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'unfold-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
      }),
    }
  )
)
