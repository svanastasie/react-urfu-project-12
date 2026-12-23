import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      username: null,
      setSession: ({ token, username }) => set({ token, username }),
      clearSession: () => {
        set({ token: null, username: null })
        useAuthStore.persist?.clearStorage()
      },
    }),
    {
      name: 'chat-auth',
      partialize: ({ token, username }) => ({ token, username }),
    },
  ),
)
