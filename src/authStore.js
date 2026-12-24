import { useStore } from 'zustand'
import { persist } from 'zustand/middleware'
import { createStore } from 'zustand/vanilla'
import { useAppState } from './appState.js'

export function createAuthStore(persistSession) {
  const initialState = (set, _get, store) => ({
    token: null,
    username: null,
    setSession: ({ token, username }) => set({ token, username }),
    clearSession: () => {
      set({ token: null, username: null })
      store.persist?.clearStorage()
    },
  })

  if (persistSession) {
    return createStore(persist(initialState, {
      name: 'chat-auth',
      partialize: ({ token, username }) => ({ token, username }),
    }))
  }

  return createStore(initialState)
}

export function useAuthStore(selector) {
  return useStore(useAppState().auth, selector)
}
