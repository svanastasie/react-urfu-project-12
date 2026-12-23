import { hasLength, matchesField, useForm } from '@mantine/form'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useAuthStore } from './authStore.js'

const validateUsernameLength = hasLength({ min: 3, max: 20 }, 'auth.signup.errors.usernameLength')
const validatePasswordMatch = matchesField('password', 'auth.signup.errors.passwordMismatch')

const fields = [
  { name: 'username', type: 'text', autoComplete: 'username' },
  { name: 'password', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmPassword', type: 'password', autoComplete: 'new-password' },
]

export default function SignupPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const submittingRef = useRef(false)
  const [submitError, setSubmitError] = useState('')
  const form = useForm({
    initialValues: { username: '', password: '', confirmPassword: '' },
    validate: {
      username: (value) => value.trim() ? validateUsernameLength(value) : 'auth.signup.errors.usernameRequired',
      password: (value) => {
        if (!value.trim()) {
          return 'auth.signup.errors.passwordRequired'
        }

        return value.length < 6 ? 'auth.signup.errors.passwordLength' : null
      },
      confirmPassword: (value, values) => value.trim()
        ? validatePasswordMatch(value, values)
        : 'auth.signup.errors.confirmPasswordRequired',
    },
  })

  const handleSubmit = async ({ username, password }) => {
    submittingRef.current = true

    try {
      const response = await fetch('/api/v1/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      })

      if (response.status === 409) {
        form.setFieldError('username', 'auth.signup.errors.usernameTaken')
        return
      }

      if (!response.ok) {
        throw new Error(`Signup failed: HTTP ${response.status}`)
      }

      setSession(await response.json())
      navigate('/', { replace: true })
    } catch {
      setSubmitError('auth.signup.errors.requestFailed')
    } finally {
      submittingRef.current = false
    }
  }

  const handleFormSubmit = (event) => {
    if (submittingRef.current) {
      event.preventDefault()
      return
    }

    setSubmitError('')
    form.onSubmit(handleSubmit)(event)
  }

  return (
    <main>
      <h1>{t('auth.signup.title')}</h1>
      <form className="signup-form" noValidate onSubmit={handleFormSubmit}>
        {fields.map(({ name, type, autoComplete }) => {
          const id = `signup-${name}`
          const error = form.errors[name]

          return (
            <div className="signup-field" key={name}>
              <label htmlFor={id}>{t(`auth.fields.${name}`)}</label>
              <input
                id={id}
                name={name}
                type={type}
                autoComplete={autoComplete}
                readOnly={form.submitting}
                required
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                {...form.getInputProps(name, { withError: false })}
              />
              {error && <p id={`${id}-error`} role="alert">{t(error)}</p>}
            </div>
          )
        })}
        {submitError && <p role="alert">{t(submitError)}</p>}
        <button type="submit" disabled={form.submitting}>
          {t(form.submitting ? 'auth.signup.submitting' : 'auth.signup.submit')}
        </button>
      </form>
    </main>
  )
}
