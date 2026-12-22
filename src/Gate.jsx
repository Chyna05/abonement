import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import Layout from './Layout.jsx'

function translate(msg) {
  if (msg.includes('Invalid login credentials')) return 'Неверная почта или пароль'
  if (msg.includes('already registered')) return 'Такой аккаунт уже существует'
  if (msg.includes('at least 6')) return 'Пароль должен быть не короче 6 символов'
  if (msg.includes('Email not confirmed')) return 'Почта не подтверждена'
  if (msg.includes('valid email')) return 'Введите корректную почту'
  return msg
}

export default function Gate() {
  const [session, setSession] = useState(undefined)
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) =>
      setSession(s)
    )
    return () => data.subscription.unsubscribe()
  }, [])

  async function submit(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    setBusy(true)
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) setError(translate(error.message))
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) setError(translate(error.message))
      else if (!data.session)
        setInfo('Проверьте почту: мы отправили письмо для подтверждения.')
    }
    setBusy(false)
  }

  if (session === undefined) {
    return <div className="app"><p className="muted">Загрузка...</p></div>
  }

  if (session) {
    return <Layout session={session} />
  }

  return (
    <div className="app">
      <h1>Учёт абонементов</h1>
      <form className="card form" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Вход' : 'Регистрация'}</h2>
        <label>
          Почта
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@mail.com"
            required
          />
        </label>
        <label>
          Пароль
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Не короче 6 символов"
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        {info && <p className="muted">{info}</p>}
        <button type="submit" disabled={busy}>
          {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
        </button>
        <p className="muted switch">
          {mode === 'login' ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              setMode(mode === 'login' ? 'signup' : 'login')
              setError('')
              setInfo('')
            }}
          >
            {mode === 'login' ? 'Зарегистрироваться' : 'Войти'}
          </a>
        </p>
      </form>
    </div>
  )
}