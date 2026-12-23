import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { useAuthStore } from './authStore.js'
import { useChatUiStore } from './chatUiStore.js'

export default function Header() {
  const token = useAuthStore((state) => state.token)
  const clearSession = useAuthStore((state) => state.clearSession)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const handleLogout = () => {
    clearSession()
    queryClient.clear()
    useChatUiStore.setState(useChatUiStore.getInitialState())
    navigate('/login', { replace: true })
  }

  return (
    <header className="site-header">
      <Link to="/">Hexlet Chat</Link>
      {token && <button type="button" onClick={handleLogout}>Выйти</button>}
    </header>
  )
}
