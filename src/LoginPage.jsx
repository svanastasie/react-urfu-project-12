import { useState } from 'react'
import { useForm } from '@mantine/form'
import { Link, useNavigate } from 'react-router'
import { useAuthStore } from './authStore.js'

export default function LoginPage() {
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const [submitError, setSubmitError] = useState('')
  const form = useForm({
    initialValues: {
      username: '',
      password: '',
    },
  })

  const handleSubmit = async ({ username, password }) => {
    setSubmitError('')

    let response
    try {
      response = await fetch('/api/v1/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
    } catch {
      setSubmitError('Не удалось подключиться к серверу. Проверьте подключение и попробуйте снова.')
      return
    }

    if (response.status === 401) {
      setSubmitError('Неверное имя пользователя или пароль')
      return
    }

    if (!response.ok) {
      return
    }

    setSession(await response.json())
    navigate('/', { replace: true })
  }

  return (
    <main>
      <h1>Вход</h1>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <div>
          <label htmlFor="username">Имя пользователя</label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            {...form.getInputProps('username')}
          />
        </div>
        <div>
          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            {...form.getInputProps('password')}
          />
        </div>
        {submitError && <p role="alert">{submitError}</p>}
        <button type="submit" disabled={form.submitting}>Войти</button>
      </form>
      <p><Link to="/signup">Регистрация</Link></p>
    </main>
  )
}
