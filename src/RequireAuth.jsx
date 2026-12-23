import { Navigate } from 'react-router'
import { useAuthStore } from './authStore.js'

export default function RequireAuth({ children }) {
  const token = useAuthStore((state) => state.token)

  return token ? children : <Navigate to="/login" replace />
}
