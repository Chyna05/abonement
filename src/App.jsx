import { useState, useEffect } from 'react'
import { loadSettings } from './settings'
import { loadPlans } from './plans'

const KEY = 'abonement-clients'

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

function today() {
  return new Date().toLocaleDateString('en-CA')
}

function addDays(dateStr, n) {
  const d = new Date((dateStr || today()) + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return d.toLocaleDateString('en-CA')
}

function fmt(d) {
  return d ? d.split('-').reverse().join('.') : ''
}

function fullName(c) {
  return [c.firstName, c.lastName].filter(Boolean).join(' ') || c.name || ''
}

function getStatus(c) {
  if (c.left === 0) return { text: 'Закончился', cls: 'bad' }
  if (c.until && c.until < today()) return { text: 'Срок истёк', cls: 'bad' }
  if (c.left <= 2) return { text: 'Скоро закончится', cls: 'warn' }
  return { text: 'Активен', cls: 'ok' }
}

function normalizePhone(p) {
  let d = (p || '').replace(/\D/g, '')
  if (d.length === 11 && d.startsWith('8')) d = '7' + d.slice(1)
  if (d.length === 10) d = '7' + d
  return d
}

function reminderText(c) {
  const s = loadSettings()
  const expired = c.left === 0 || (c.until && c.until < today())
  const t = expired ? s.templateExpired : s.template
  const name = c.firstName || c.name || ''
  return t.replaceAll('{name}', name).replaceAll('{left}', String(c.left))
}

function whatsappLink(c) {
  const phone = normalizePhone(c.phone)
  return `https://wa.me/${phone}?text=${encodeURIComponent(reminderText(c))}`
}

function emptyForm() {
  return {
    firstName: '',
    lastName: '',
    birthDate: '',
    gender: '',
    phone: '',
    email: '',
    regDate: today(),
    planId: '',
    total: loadSettings().defaultTotal,
    until: '',
  }
}

export default function App() {
  const [clients, setClients] = useState(load)
  const [plans] = useState(loadPlans)
  const [form, setForm] = useState(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState(null)
  const [secs, setSecs] = useState(6)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(clients))
  }, [clients])

  useEffect(() => {
    if (!toast) return
    setSecs(6)
    const t = setInterval(() => setSecs((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [toast])

  useEffect(() => {
    if (toast && secs <= 0) setToast(null)
  }, [secs, toast])

  useEffect(() => {
    if (!showForm) return
    const onKey = (e) => {
      if (e.key === 'Escape') setShowForm(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showForm])

  function change(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function changeRegDate(value) {
    const p = plans.find((x) => String(x.id) === form.planId)
    setForm((f) => ({
      ...f,
      regDate: value,
      until: p ? addDays(value, p.days) : f.until,
    }))
  }

  function choosePlan(id) {
    const p = plans.find((x) => String(x.id) === id)
    setForm((f) => ({
      ...f,
      planId: id,
      total: p ? p.lessons : f.total,
      until: p ? addDays(f.regDate, p.days) : f.until,
    }))
  }

  function openForm() {
    setForm(emptyForm())
    setShowForm(true)
  }

  function addClient(e) {
    e.preventDefault()
    if (!form.firstName.trim()) return
    const count = Math.max(1, Number(form.total) || 1)
    const plan = plans.find((x) => String(x.id) === form.planId)
    setClients([
      {
        id: Date.now(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        birthDate: form.birthDate,
        gender: form.gender,
        phone: form.phone.trim(),
        email: form.email.trim(),
        regDate: form.regDate || today(),
        total: count,
        left: count,
        until: form.until,
        planName: plan ? plan.name : '',
        visits: [],
      },
      ...clients,
    ])
    setShowForm(false)
    setForm(emptyForm())
  }

  function attend(c) {
    if (c.left === 0) return
    setClients(
      clients.map((x) =>
        x.id === c.id
          ? { ...x, left: x.left - 1, visits: [...(x.visits || []), today()] }
          : x
      )
    )
    setToast({ id: c.id, name: fullName(c), key: Date.now() })
  }

  function undo() {
    if (!toast) return
    setClients(
      clients.map((x) =>
        x.id === toast.id
          ? { ...x, left: x.left + 1, visits: (x.visits || []).slice(0, -1) }
          : x
      )
    )
    setToast(null)
  }

  function renew(c) {
    const countText = prompt('Сколько занятий в новом абонементе?', c.total)
    if (countText === null) return
    const count = Number(countText)
    if (!count || count < 1) return
    const newUntil = prompt('Действует до (ГГГГ-ММ-ДД):', addDays(today(), 30))
    if (newUntil === null) return
    setClients(
      clients.map((x) =>
        x.id === c.id ? { ...x, total: count, left: count, until: newUntil } : x
      )
    )
  }

  function editPhone(c) {
    const p = prompt('Телефон клиента (например, +7 777 123 45 67):', c.phone || '')
    if (p === null) return
    setClients(clients.map((x) => (x.id === c.id ? { ...x, phone: p.trim() } : x)))
  }

  function remove(id) {
    if (confirm('Удалить клиента?')) {
      setClients(clients.filter((c) => c.id !== id))
    }
  }

  const q = search.trim().toLowerCase()
  const shown = clients.filter((c) =>
    [fullName(c), c.phone, c.email].join(' ').toLowerCase().includes(q)
  )

  return (
    <div className="app">
      <div className="page-head">
        <h1>Клиенты</h1>
        <button className="add-btn" onClick={openForm}>
          + Новый абонемент
        </button>
      </div>

      <h2>Все клиенты ({clients.length})</h2>

      {clients.length > 0 && (
        <input
          className="search"
          placeholder="Поиск по имени, телефону или почте"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}

      {clients.length === 0 && (
        <p className="muted">
          Пока никого нет. Нажмите «+ Новый абонемент», чтобы добавить первого
          клиента.
        </p>
      )}
      {clients.length > 0 && shown.length === 0 && (
        <p className="muted">Никого не найдено.</p>
      )}

      {shown.map((c) => {
        const s = getStatus(c)
        const needsReminder = s.cls !== 'ok'
        const hasPhone = normalizePhone(c.phone).length >= 10
        const lastVisit = c.visits && c.visits[c.visits.length - 1]
        const personal = [
          c.birthDate && `Родился(ась): ${fmt(c.birthDate)}`,
          c.gender,
        ]
          .filter(Boolean)
          .join(' · ')
        return (
          <div className="card client" key={c.id}>
            <div>
              <strong>{fullName(c)}</strong>
              {c.planName && <div className="muted">{c.planName}</div>}
              <div className="muted">
                Осталось {c.left} из {c.total}
                {c.until && ` · до ${fmt(c.until)}`}
              </div>
              {lastVisit && (
                <div className="muted">Последнее занятие: {fmt(lastVisit)}</div>
              )}
              {c.phone && <div className="muted">{c.phone}</div>}
              {c.email && <div className="muted">{c.email}</div>}
              {personal && <div className="muted">{personal}</div>}
              {c.regDate && (
                <div className="muted">Регистрация: {fmt(c.regDate)}</div>
              )}
              <span className={`badge ${s.cls}`}>{s.text}</span>
            </div>
            <div className="actions">
              <button onClick={() => attend(c)} disabled={c.left === 0}>
                Был на занятии
              </button>
              {needsReminder && hasPhone && (
                <a
                  className="btn whatsapp"
                  href={whatsappLink(c)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Напомнить
                </a>
              )}
              {!hasPhone && (
                <button className="ghost" onClick={() => editPhone(c)}>
                  Телефон
                </button>
              )}
              <button className="ghost" onClick={() => renew(c)}>
                Продлить
              </button>
              <button className="ghost" onClick={() => remove(c.id)}>
                Удалить
              </button>
            </div>
          </div>
        )
      })}

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>Новый абонемент</h2>
              <button className="ghost" onClick={() => setShowForm(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={addClient}>
              <h3 className="sub">Личные данные</h3>
              <div className="row2">
                <label>
                  Имя
                  <input
                    value={form.firstName}
                    onChange={(e) => change('firstName', e.target.value)}
                    placeholder="Айгерим"
                    required
                    autoFocus
                  />
                </label>
                <label>
                  Фамилия
                  <input
                    value={form.lastName}
                    onChange={(e) => change('lastName', e.target.value)}
                    placeholder="Нурланова"
                  />
                </label>
              </div>
              <div className="row2">
                <label>
                  Дата рождения
                  <input
                    type="date"
                    value={form.birthDate}
                    onChange={(e) => change('birthDate', e.target.value)}
                  />
                </label>
                <label>
                  Пол
                  <select
                    value={form.gender}
                    onChange={(e) => change('gender', e.target.value)}
                  >
                    <option value="">Не указан</option>
                    <option value="Женский">Женский</option>
                    <option value="Мужской">Мужской</option>
                  </select>
                </label>
              </div>
              <label>
                Номер телефона (для WhatsApp)
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => change('phone', e.target.value)}
                  placeholder="+7 777 123 45 67"
                />
              </label>
              <label>
                Электронная почта
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => change('email', e.target.value)}
                  placeholder="name@mail.com"
                />
              </label>
              <label>
                Дата регистрации
                <input
                  type="date"
                  value={form.regDate}
                  onChange={(e) => changeRegDate(e.target.value)}
                />
              </label>

              <h3 className="sub">Абонемент</h3>
              {plans.length > 0 && (
                <label>
                  Вид абонемента
                  <select
                    value={form.planId}
                    onChange={(e) => choosePlan(e.target.value)}
                  >
                    <option value="">Свой вариант</option>
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.lessons} зан., {p.days} дн.)
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <div className="row2">
                <label>
                  Сколько занятий
                  <input
                    type="number"
                    min="1"
                    value={form.total}
                    onChange={(e) => change('total', e.target.value)}
                  />
                </label>
                <label>
                  Действует до
                  <input
                    type="date"
                    value={form.until}
                    onChange={(e) => change('until', e.target.value)}
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => setShowForm(false)}
                >
                  Отмена
                </button>
                <button type="submit">Сохранить</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" key={toast.key}>
          <span>Отмечено: {toast.name}</span>
          <button onClick={undo}>Отменить · {secs}</button>
          <div className="toast-bar" />
        </div>
      )}
    </div>
  )
}