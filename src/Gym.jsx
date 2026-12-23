import { useState, useEffect } from 'react'
import { loadPlans } from './plans'

const DAYS = [
  'Понедельник', 'Вторник', 'Среда',
  'Четверг', 'Пятница', 'Суббота', 'Воскресенье'
]

const DEFAULT_HOURS = DAYS.map((day, i) => ({
  day,
  open: i < 5 ? '07:00' : '09:00',
  close: i < 5 ? '22:00' : '17:00'
}))

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export default function Gym() {
  const [hours, setHours] = useState(() =>
    read('gym-hours', DEFAULT_HOURS)
  )

  const [classes, setClasses] = useState(() =>
    read('gym-classes', [])
  )

  const [day, setDay] = useState(0)
  const [time, setTime] = useState('18:00')
  const [name, setName] = useState('')
  const [coach, setCoach] = useState('')
  const [editing, setEditing] = useState(false)

  const plans = loadPlans()

  useEffect(() => {
    localStorage.setItem('gym-hours', JSON.stringify(hours))
  }, [hours])

  useEffect(() => {
    localStorage.setItem('gym-classes', JSON.stringify(classes))
  }, [classes])

  function changeHour(index, field, value) {
    setHours(prev => prev.map((h, i) =>
      i === index ? { ...h, [field]: value } : h
    ))
  }

  function addClass(e) {
    e.preventDefault()
    if (!name.trim()) return

    setClasses(prev => [
      ...prev,
      {
        id: Date.now(),
        day: Number(day),
        time,
        name: name.trim(),
        coach: coach.trim()
      }
    ])

    setName('')
    setCoach('')
  }

  function removeClass(id) {
    if (confirm('Удалить занятие?')) {
      setClasses(prev => prev.filter(c => c.id !== id))
    }
  }

  return (
    <div className="gym-page" style={{
      maxWidth: 960,
      margin: '0 auto',
      padding: '24px 16px 90px'
    }}>
      <header style={{
        background: '#17232f',
        color: 'white',
        borderRadius: 16,
        padding: 24,
        marginBottom: 20
      }}>
        <h1>Corner Boxing Club</h1>
        <p>Расписание, часы работы и тарифы</p>
      </header>

      <section className="card">
        <h2>Часы работы</h2>

        <button onClick={() => setEditing(!editing)}>
          {editing ? 'Готово' : 'Изменить часы'}
        </button>

        {hours.map((h, i) => (
          <div key={h.day} style={{
            padding: '12px 0',
            borderBottom: '1px solid #ddd'
          }}>
            <strong>{h.day}</strong>

            {editing ? (
              <div className="row2">
                <input
                  aria-label={`Открытие ${h.day}`}
                  type="time"
                  value={h.open}
                  onChange={e =>
                    changeHour(i, 'open', e.target.value)
                  }
                />

                <input
                  aria-label={`Закрытие ${h.day}`}
                  type="time"
                  value={h.close}
                  onChange={e =>
                    changeHour(i, 'close', e.target.value)
                  }
                />
              </div>
            ) : (
              <div className="muted">
                {h.open} — {h.close}
              </div>
            )}
          </div>
        ))}
      </section>

      <section className="card">
        <h2>Расписание</h2>

        {DAYS.map((d, i) => {
          const items = classes
            .filter(c => c.day === i)
            .sort((a, b) => a.time.localeCompare(b.time))

          return (
            <div key={d} style={{ marginBottom: 20 }}>
              <h3>{d}</h3>

              {!items.length && (
                <p className="muted">Нет занятий</p>
              )}

              {items.map(c => (
                <div key={c.id} style={{
                  padding: 12,
                  background: '#f1f5f9',
                  borderRadius: 10,
                  marginBottom: 8
                }}>
                  <strong>{c.time} · {c.name}</strong>

                  {c.coach && (
                    <p>Тренер · {c.coach}</p>
                  )}

                  <button
                    className="ghost"
                    onClick={() => removeClass(c.id)}
                  >
                    Удалить
                  </button>
                </div>
              ))}
            </div>
          )
        })}

        <form onSubmit={addClass}>
          <h3>Добавить занятие</h3>

          <label>
            День недели
            <select
              value={day}
              onChange={e => setDay(Number(e.target.value))}
            >
              {DAYS.map((d, i) => (
                <option key={d} value={i}>{d}</option>
              ))}
            </select>
          </label>

          <label>
            Время
            <input
              type="time"
              required
              value={time}
              onChange={e => setTime(e.target.value)}
            />
          </label>

          <label>
            Название занятия
            <input
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Групповое занятие"
            />
          </label>

          <label>
            Тренер
            <input
              value={coach}
              onChange={e => setCoach(e.target.value)}
              placeholder="Имя тренера"
            />
          </label>

          <button type="submit">
            Добавить занятие
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Тарифы</h2>

        {plans.length === 0 && (
          <p className="muted">
            Добавьте тарифы в разделе «Мои абонементы».
          </p>
        )}

        {plans.map(p => (
          <div key={p.id} style={{
            padding: 16,
            marginBottom: 10,
            background: '#f1f5f9',
            borderRadius: 12
          }}>
            <h3>{p.name}</h3>

            <strong style={{
              fontSize: 24,
              color: '#c83e2c'
            }}>
              {Number(p.price).toLocaleString('ru-RU')} ₸
            </strong>

            <p>{p.lessons} занятий</p>
            <p>Срок · {p.days} дней</p>
          </div>
        ))}
      </section>
    </div>
  )
}