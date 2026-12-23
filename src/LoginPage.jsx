import { useForm } from '@mantine/form'

export default function LoginPage() {
  const form = useForm({
    initialValues: {
      username: '',
      password: '',
    },
  })

  return (
    <main>
      <h1>Вход</h1>
      <form onSubmit={(event) => event.preventDefault()}>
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
        <button type="submit">Войти</button>
      </form>
    </main>
  )
}
