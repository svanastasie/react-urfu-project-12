import { Link } from 'react-router'
import { useAuthStore } from './authStore.js'

export default function Header() {
  const token = useAuthStore((state) => state.token)

  return (
    <header className="site-header">
      <Link to="/">Hexlet Chat</Link>
      {token && <button type="button" disabled>Выйти</button>}
    </header>
  )
}
