import { useState, useEffect } from 'react'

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

function inDays(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toLocaleDateString('en-CA')
}

function getStatus(c) {
  if (c.left === 0) return { text: 'Закончился', cls: 'bad' }
  if (c.until && c.until < today()) return { text: 'Срок истёк', cls: 'bad' }
  if (c.left <= 2) return { text: 'Скоро закончится', cls: 'warn' }
  return { text: 'Активен', cls: 'ok' }
}

export default function App() {
  const [clients, setClients] = useState(load)
  const [name, setName] = useState('')
  const [total, setTotal] = useState(8)
  const [until, setUntil] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(clients))
  }, [clients])

  function addClient(e) {
    e.preventDefault()
    if (!name.trim()) return
    const count = Number(total)
    setClients([
      ...clients,
      { id: Date.now(), name: name.trim(), total: count, left: count, until },
    ])
    setName('')
    setTotal(8)
    setUntil('')
  }

  function attend(id) {
    setClients(
      clients.map((c) =>
        c.id === id && c.left > 0 ? { ...c, left: c.left - 1 } : c
      )
    )
  }

  function renew(c) {
    const countText = prompt('Сколько занятий в новом абонементе?', c.total)
    if (countText === null) return
    const count = Number(countText)
    if (!count || count < 1) return
    const newUntil = prompt('Действует до (ГГГГ-ММ-ДД):', inDays(30))
    if (newUntil === null) return
    setClients(
      clients.map((x) =>
        x.id === c.id ? { ...x, total: count, left: count, until: newUntil } : x
      )
    )
  }

  function remove(id) {
    if (confirm('Удалить клиента?')) {
      setClients(clients.filter((c) => c.id !== id))
    }
  }

  const shown = clients.filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase())
  )

  return (
    <div className="app">
      <h1>Учёт абонементов</h1>

      <form className="card form" onSubmit={addClient}>
        <h2>Новый клиент</h2>
        <label>
          Имя
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Например, Айгерим"
          />
        </label>
        <label>
          Сколько занятий в абонементе
          <input
            type="number"
            min="1"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
          />
        </label>
        <label>
          Действует до
          <input
            type="date"
            value={until}
            onChange={(e) => setUntil(e.target.value)}
          />
        </label>
        <button type="submit">Добавить</button>
      </form>

      <h2>Клиенты ({clients.length})</h2>

      {clients.length > 0 && (
        <input
          className="search"
          placeholder="Поиск по имени"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}

      {clients.length === 0 && <p className="muted">Пока никого нет.</p>}
      {clients.length > 0 && shown.length === 0 && (
        <p className="muted">Никого не найдено.</p>
      )}

      {shown.map((c) => {
        const s = getStatus(c)
        return (
          <div className="card client" key={c.id}>
            <div>
              <strong>{c.name}</strong>
              <div className="muted">
                Осталось {c.left} из {c.total}
                {c.until && ` · до ${c.until}`}
              </div>
              <span className={`badge ${s.cls}`}>{s.text}</span>
            </div>
            <div className="actions">
              <button onClick={() => attend(c.id)} disabled={c.left === 0}>
                Был на занятии
              </button>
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
    </div>
  )
}