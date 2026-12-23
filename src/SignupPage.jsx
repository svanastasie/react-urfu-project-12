import { hasLength, matchesField, useForm } from '@mantine/form'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuthStore } from './authStore.js'

const validateUsernameLength = hasLength({ min: 3, max: 20 }, 'Введите от 3 до 20 символов.')
const validatePasswordMatch = matchesField('password', 'Пароли должны совпадать.')

const fields = [
  { name: 'username', label: 'Имя пользователя', type: 'text', autoComplete: 'username' },
  { name: 'password', label: 'Пароль', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Подтверждение пароля', type: 'password', autoComplete: 'new-password' },
]

export default function SignupPage() {
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const submittingRef = useRef(false)
  const [submitError, setSubmitError] = useState('')
  const form = useForm({
    initialValues: { username: '', password: '', confirmPassword: '' },
    validate: {
      username: (value) => value.trim() ? validateUsernameLength(value) : 'Введите имя пользователя.',
      password: (value) => {
        if (!value.trim()) {
          return 'Введите пароль.'
        }

        return value.length < 6 ? 'Пароль должен содержать не менее 6 символов.' : null
      },
      confirmPassword: (value, values) => value.trim()
        ? validatePasswordMatch(value, values)
        : 'Подтвердите пароль.',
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
        form.setFieldError('username', 'Пользователь с таким именем уже существует.')
        return
      }

      if (!response.ok) {
        throw new Error(`Signup failed: HTTP ${response.status}`)
      }

      setSession(await response.json())
      navigate('/', { replace: true })
    } catch {
      setSubmitError('Не удалось зарегистрироваться. Попробуйте снова.')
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
      <h1>Регистрация</h1>
      <form className="signup-form" noValidate onSubmit={handleFormSubmit}>
        {fields.map(({ name, label, type, autoComplete }) => {
          const id = `signup-${name}`
          const error = form.errors[name]

          return (
            <div className="signup-field" key={name}>
              <label htmlFor={id}>{label}</label>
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
              {error && <p id={`${id}-error`} role="alert">{error}</p>}
            </div>
          )
        })}
        {submitError && <p role="alert">{submitError}</p>}
        <button type="submit" disabled={form.submitting}>
          {form.submitting ? 'Регистрируем…' : 'Зарегистрироваться'}
        </button>
      </form>
    </main>
  )
}
