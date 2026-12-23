import { useState } from 'react'
import './dashboard.css'

export default function ClientDashboard({ clients, shown, search, setSearch, openForm, getStatus, fullName, fmt, today, attend, renew, remove, editPhone, normalizePhone, whatsappLink }) {
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState(null)
  const active = clients.filter(c => getStatus(c).cls !== 'bad')
  const visitsToday = clients.reduce((n, c) => n + (c.visits || []).filter(d => d === today()).length, 0)
  const attention = clients.filter(c => getStatus(c).cls !== 'ok')
  const visible = shown.filter(c => filter === 'all' || (filter === 'active' && getStatus(c).cls !== 'bad') || (filter === 'attention' && getStatus(c).cls !== 'ok') || (filter === 'expired' && getStatus(c).cls === 'bad'))
  const stats = [
    { label: 'Активные клиенты', value: active.length, tone: 'green', filter: 'active' },
    { label: 'Посещения сегодня', value: visitsToday, tone: 'blue' },
    { label: 'Требуют внимания', value: attention.length, tone: 'amber', filter: 'attention' },
    { label: 'Всего клиентов', value: clients.length, tone: 'purple', filter: 'all' },
  ]
  return (
    <div className="app dashboard">
      <header className="dashboard-head">
        <div><div className="eyebrow">Управление залом</div><h1>Клиенты</h1><p className="dashboard-sub">Посещения и абонементы в одном месте</p></div>
        <button className="primary-action" onClick={openForm}>+ Новый абонемент</button>
      </header>
      <section className="stats-grid" aria-label="Сводка по залу">
        {stats.map(s => <div className={`stat-card ${s.tone}`} key={s.label}>
          <span className="stat-label">{s.label}</span><strong>{s.value}</strong>
        </div>)}
      </section>
      <section className="client-section">
        <div className="section-title"><h2>Список клиентов</h2><span>{visible.length} из {clients.length}</span></div>
        <input className="search dashboard-search" aria-label="Поиск клиентов" placeholder="Поиск по имени, телефону или почте" value={search} onChange={e => setSearch(e.target.value)} />
        <div className="filter-row" aria-label="Фильтр клиентов">
          {[['all', 'Все'], ['active', 'Активные'], ['attention', 'Внимание'], ['expired', 'Завершённые']].map(([id, label]) =>
            <button key={id} className={filter === id ? 'selected' : ''} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
        </div>
        {visible.length === 0 && <p className="empty-list">{clients.length ? 'По выбранным условиям клиентов нет.' : 'Пока нет клиентов. Добавьте первый абонемент.'}</p>}
        <div className="client-list">{visible.map(c => {
          const status = getStatus(c)
          const name = fullName(c)
          const lastVisit = (c.visits || []).at(-1)
          const isOpen = expanded === c.id
          const hasPhone = normalizePhone(c.phone).length >= 10
          const percent = Math.max(0, Math.min(100, (Number(c.left) / Number(c.total)) * 100 || 0))
          return <article className="client-entry" key={c.id}>
            <div className="client-summary">
              <div className="client-identity"><span className="avatar" aria-hidden="true">{name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'К'}</span>
                <div><strong>{name || 'Клиент'}</strong><div className="entry-meta">{c.planName || 'Индивидуальный абонемент'}</div></div>
              </div>
              <span className={`badge ${status.cls}`}>{status.text}</span>
            </div>
            <div className="client-progress"><span>Осталось <b>{c.left} из {c.total}</b></span><div className="progress-track"><i style={{ width: `${percent}%` }} /></div></div>
            <div className="entry-meta">{c.until ? `Действует до ${fmt(c.until)}` : 'Срок не указан'}{lastVisit ? ` · Последнее посещение ${fmt(lastVisit)}` : ''}</div>
            <div className="entry-actions">
              <button onClick={() => attend(c)} disabled={status.cls === 'bad'}>Отметить посещение</button>
              <button className="ghost" onClick={() => setExpanded(isOpen ? null : c.id)} aria-expanded={isOpen}> {isOpen ? 'Свернуть' : 'Подробнее'} </button>
            </div>
            {isOpen && <div className="entry-details">
              {c.phone && <div>Телефон · {c.phone}</div>}{c.email && <div>Почта · {c.email}</div>}
              {c.birthDate && <div>Дата рождения · {fmt(c.birthDate)}</div>}{c.gender && <div>Пол · {c.gender}</div>}
              {c.regDate && <div>Регистрация · {fmt(c.regDate)}</div>}
              <div>Посещения · {(c.visits || []).length}</div>
              <div className="entry-actions">
                <button className="ghost" onClick={() => renew(c)}>Продлить</button>
                <button className="ghost" onClick={() => editPhone(c)}>Телефон</button>
                {status.cls !== 'ok' && hasPhone && <a className="btn whatsapp" href={whatsappLink(c)} target="_blank" rel="noopener noreferrer">Напомнить</a>}
                <button className="delete-action" onClick={() => remove(c.id)}>Удалить</button>
              </div>
            </div>}
          </article>
        })}</div>
      </section>
    </div>
  )
}
