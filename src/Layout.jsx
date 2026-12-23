import Trainers from './Trainers.jsx'
import Gym from './Gym.jsx'
import { useState } from 'react'
import { supabase } from './supabase'
import App from './App.jsx'
import Plans from './Plans.jsx'
import { loadSettings, saveSettings, DEFAULTS } from './settings'

const PAGES = [
  { id: 'gym', label: 'Зал', icon: '🥊' },
  { id: 'clients', label: 'Клиенты', icon: '👥' },
  { id: 'trainers', label: 'Тренеры', icon: '🥊' },
  { id: 'plans', label: 'Мои абонементы', icon: '🎫' },
  { id: 'account', label: 'Мой аккаунт', icon: '👤' },
  { id: 'settings', label: 'Настройки', icon: '⚙️' },
]

function Account({ session }) {
  const user = session.user
  const created = new Date(user.created_at).toLocaleDateString('ru-RU')
  return (
    <div className="app">
      <h1>Мой аккаунт</h1>
      <div className="card">
        <div className="muted">Почта</div>
        <strong>{user.email}</strong>
        <div className="muted" style={{ marginTop: 12 }}>
          Аккаунт создан
        </div>
        <strong>{created}</strong>
      </div>
      <button className="ghost" onClick={() => supabase.auth.signOut()}>
        Выйти из аккаунта
      </button>
    </div>
  )
}

function Settings({ onSaved }) {
  const [s, setS] = useState(loadSettings)
  const [saved, setSaved] = useState(false)

  function change(key, value) {
    setS({ ...s, [key]: value })
    setSaved(false)
  }

  function save(e) {
    e.preventDefault()
    const clean = {
      studio: s.studio.trim(),
      defaultTotal: Math.max(1, Number(s.defaultTotal) || DEFAULTS.defaultTotal),
      template: s.template.trim() || DEFAULTS.template,
      templateExpired: s.templateExpired.trim() || DEFAULTS.templateExpired,
    }
    saveSettings(clean)
    setS(clean)
    onSaved(clean)
    setSaved(true)
  }

  return (
    <div className="app">
      <h1>Настройки</h1>
      <form className="card form" onSubmit={save}>
        <label>
          Название студии (показывается слева вверху)
          <input
            value={s.studio}
            onChange={(e) => change('studio', e.target.value)}
            placeholder="Например, Студия танцев Aura"
          />
        </label>
        <label>
          Занятий в абонементе по умолчанию
          <input
            type="number"
            min="1"
            value={s.defaultTotal}
            onChange={(e) => change('defaultTotal', e.target.value)}
          />
        </label>
        <label>
          Напоминание, когда занятия заканчиваются
          <textarea
            value={s.template}
            onChange={(e) => change('template', e.target.value)}
          />
        </label>
        <label>
          Напоминание, когда абонемент закончился
          <textarea
            value={s.templateExpired}
            onChange={(e) => change('templateExpired', e.target.value)}
          />
        </label>
        <p className="muted">
          В тексте можно писать {'{name}'} (имя клиента) и {'{left}'} (сколько
          занятий осталось).
        </p>
        <button type="submit">Сохранить</button>
        {saved && <p className="saved">Сохранено</p>}
      </form>
    </div>
  )
}

export default function Layout({ session }) {
  const [page, setPage] = useState('gym')
  const [studio, setStudio] = useState(loadSettings().studio)

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">{studio || 'Учёт абонементов'}</div>
        <nav>
          {PAGES.map((p) => (
            <button
              key={p.id}
              className={`nav-btn ${page === p.id ? 'active' : ''}`}
              onClick={() => setPage(p.id)}
            >
              <span className="nav-icon">{p.icon}</span>
              <span>{p.label}</span>
            </button>
          ))}
        </nav>
        <button className="nav-btn logout" onClick={() => supabase.auth.signOut()}>
          <span className="nav-icon">🚪</span>
          <span>Выйти</span>
        </button>
      </aside>

      <main className="content">
        {page === 'gym' && <Gym />}
        {page === 'clients' && <App />}
        {page === 'trainers' && <Trainers />}
        {page === 'plans' && <Plans />}
        {page === 'account' && <Account session={session} />}
        {page === 'settings' && (
          <Settings onSaved={(s) => setStudio(s.studio)} />
        )}
      </main>
    </div>
  )
}