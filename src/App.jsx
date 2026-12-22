import { useState, useEffect} from 'react'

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

function normalizePhone(p) {
  let d = (p || '').replace(/\D/g, '')
  if (d.length === 11 && d.startsWith('8')) d = '7' + d.slice(1)
  if (d.length === 10) d = '7' + d
  return d
}

function reminderText(c) {
  const expired = c.left === 0 || (c.until && c.until < today())
  if (expired) {
    return `Здравствуйте, ${c.name}! Ваш абонемент закончился. Хотите продлить?`
  }
  return `Здравствуйте, ${c.name}! У вас осталось занятий: ${c.left}. Продлим абонемент?`
}

function whatsappLink(c) {
  const phone = normalizePhone(c.phone)
  return `https://wa.me/${phone}?text=${encodeURIComponent(reminderText(c))}`
}

export default function App() {
  const [clients, setClients] = useState(load)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [total, setTotal] = useState(8)
  const [until, setUntil] = useState('')
  const [search, setSearch] = useState('')
    const [toast, setToast] = useState(null)
  const [secs, setSecs] = useState(6)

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
    localStorage.setItem(KEY, JSON.stringify(clients))
  }, [clients])

  function addClient(e) {
    e.preventDefault()
    if (!name.trim()) return
    const count = Number(total)
    setClients([
      ...clients,
      {
        id: Date.now(),
        name: name.trim(),
        phone: phone.trim(),
        total: count,
        left: count,
        until,
        visits: [],
      },
    ])
    setName('')
    setPhone('')
    setTotal(8)
    setUntil('')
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
        setToast({ id: c.id, name: c.name, key: Date.now() })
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
    const newUntil = prompt('Действует до (ГГГГ-ММ-ДД):', inDays(30))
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
          Телефон (для напоминаний в WhatsApp)
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+7 777 123 45 67"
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
        const needsReminder = s.cls !== 'ok'
        const hasPhone = normalizePhone(c.phone).length >= 10
        const lastVisit = c.visits && c.visits[c.visits.length - 1]
        return (
          <div className="card client" key={c.id}>
            <div>
              <strong>{c.name}</strong>
              <div className="muted">
                Осталось {c.left} из {c.total}
                {c.until && ` · до ${c.until}`}
              </div>
              {lastVisit && (
                <div className="muted">Последнее занятие: {lastVisit}</div>
              )}
              {c.phone && <div className="muted">{c.phone}</div>}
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