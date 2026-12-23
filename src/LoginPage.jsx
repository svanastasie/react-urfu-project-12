import { useState } from 'react'
import { useForm } from '@mantine/form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { useAuthStore } from './authStore.js'

export default function LoginPage() {
  const { t } = useTranslation()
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
      setSubmitError('auth.login.errors.connection')
      return
    }

    if (response.status === 401) {
      setSubmitError('auth.login.errors.invalidCredentials')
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
      <h1>{t('auth.login.title')}</h1>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <div>
          <label htmlFor="username">{t('auth.fields.username')}</label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            {...form.getInputProps('username')}
          />
        </div>
        <div>
          <label htmlFor="password">{t('auth.fields.password')}</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            {...form.getInputProps('password')}
          />
        </div>
        {submitError && <p role="alert">{t(submitError)}</p>}
        <button type="submit" disabled={form.submitting}>{t('auth.login.submit')}</button>
      </form>
      <p><Link to="/signup">{t('auth.signup.title')}</Link></p>
    </main>
  )
}
