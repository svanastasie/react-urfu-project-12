import { hasLength, matchesField, useForm } from '@mantine/form'

const validateUsernameLength = hasLength({ min: 3, max: 20 }, 'Введите от 3 до 20 символов.')
const validatePasswordMatch = matchesField('password', 'Пароли должны совпадать.')

const fields = [
  { name: 'username', label: 'Имя пользователя', type: 'text', autoComplete: 'username' },
  { name: 'password', label: 'Пароль', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Подтверждение пароля', type: 'password', autoComplete: 'new-password' },
]

export default function SignupPage() {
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

  return (
    <main>
      <h1>Регистрация</h1>
      <form className="signup-form" noValidate onSubmit={form.onSubmit(() => {})}>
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
                required
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                {...form.getInputProps(name, { withError: false })}
              />
              {error && <p id={`${id}-error`} role="alert">{error}</p>}
            </div>
          )
        })}
        <button type="submit">Зарегистрироваться</button>
      </form>
    </main>
  )
}
