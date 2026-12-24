import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { useAppState } from './appState.js'
import { useAuthStore } from './authStore.js'

export default function Header() {
  const { t } = useTranslation()
  const token = useAuthStore((state) => state.token)
  const clearSession = useAuthStore((state) => state.clearSession)
  const { chatUi } = useAppState()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const appName = t('header.home')

  const handleLogout = () => {
    clearSession()
    queryClient.clear()
    chatUi.setState(chatUi.getInitialState())
    navigate('/login', { replace: true })
  }

  return (
    <header className="site-header">
      <title>{appName}</title>
      <Link to="/">{appName}</Link>
      {token && <button type="button" onClick={handleLogout}>{t('header.logout')}</button>}
    </header>
  )
}
