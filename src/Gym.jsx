import { useState, useEffect } from 'react'
import { loadPlans } from './plans'
import './gym.css'

const DAYS = [
  'Понедельник', 'Вторник', 'Среда',
  'Четверг', 'Пятница', 'Суббота', 'Воскресенье'
]

const DEFAULT_HOURS = DAYS.map((day, i) => ({
  day,
  open: i < 5 ? '07:00' : '09:00',
  close: i < 5 ? '22:00' : '17:00'
}))

const EXAMPLE_CLASSES = [
  { id: 1, day: 0, time: '18:00', name: 'Групповое занятие', coach: '' },
  { id: 2, day: 2, time: '18:00', name: 'Групповое занятие', coach: '' },
  { id: 3, day: 5, time: '11:00', name: 'Детская группа', coach: '' }
]

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export default function Gym() {
  const [hours, setHours] = useState(() =>
    load('gym-hours', DEFAULT_HOURS)
  )

  const [classes, setClasses] = useState(() =>
    load('gym-classes', EXAMPLE_CLASSES)
  )

  const [day, setDay] = useState(0)
  const [time, setTime] = useState('18:00')
  const [name, setName] = useState('')
  const [coach, setCoach] = useState('')
  const [filter, setFilter] = useState('all')
  const [editingHours, setEditingHours] = useState(false)

  const plans = loadPlans()

  useEffect(() => {
    localStorage.setItem('gym-hours', JSON.stringify(hours))
  }, [hours])

  useEffect(() => {
    localStorage.setItem('gym-classes', JSON.stringify(classes))
  }, [classes])

  function addClass(e) {
    e.preventDefault()
    if (!name.trim()) return

    setClasses(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        day: Number(day),
        time,
        name: name.trim(),
        coach: coach.trim()
      }
    ])

    setName('')
    setCoach('')
    setFilter('all')
  }

  function removeClass(id) {
    if (confirm('Удалить занятие из расписания?')) {
      setClasses(prev => prev.filter(c => c.id !== id))
    }
  }

  function changeHour(index, field, value) {
    setHours(prev =>
      prev.map((h, i) =>
        i === index ? { ...h, [field]: value } : h
      )
    )
  }

  return (
    <div className="gym-page">

      <header className="gym-hero">
        <div className="gym-kicker">BOXING CLUB</div>
        <h1>Наш зал</h1>
        <p>Расписание, часы работы и абонементы</p>
      </header>

      <section className="gym-section">
        <div className="gym-section-head">
          <h2>Часы работы</h2>

          <button
            className="gym-secondary"
            onClick={() => setEditingHours(!editingHours)}
          >
            {editingHours ? 'Готово' : 'Изменить'}
          </button>
        </div>

        <div className="hours-grid">
          {hours.map((h, i) => (
            <div className="hour-item" key={h.day}>
              <strong>{h.day}</strong>

              {editingHours ? (
                <div className="hour-inputs">
                  <input
                    aria-label={`Открытие: ${h.day}`}
                    type="time"
                    value={h.open}
                    onChange={e =>
                      changeHour(i, 'open', e.target.value)
                    }
                  />

                  <input
                    aria-label={`Закрытие: ${h.day}`}
                    type="time"
                    value={h.close}
                    onChange={e =>
                      changeHour(i, 'close', e.target.value)
                    }
                  />
                </div>
              ) : (
                <span>{h.open} — {h.close}</span>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="gym-section">
        <div className="gym-section-head">
          <h2>Расписание</h2>
        </div>

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          aria-label="День недели"
        >
          <option value="all">Все дни</option>
          {DAYS.map((d, i) => (
            <option key={d} value={i}>{d}</option>
          ))}
        </select>

        {DAYS.map((d, i) => {
          if (filter !== 'all' && Number(filter) !== i) return null

          const items = classes
            .filter(c => c.day === i)
            .sort((a, b) => a.time.localeCompare(b.time))

          return (
            <div className="day-group" key={d}>
              <h3>{d}</h3>

              {items.length === 0 && (
                <p className="gym-muted">Нет занятий</p>
              )}

              {items.map(c => (
                <div className="class-row" key={c.id}>
                  <span className="class-time">{c.time}</span>

                  <div className="class-info">
                    <strong>{c.name}</strong>
                    {c.coach && (
                      <small>Тренер: {c.coach}</small>
                    )}
                  </div>

                  <button
                    className="gym-secondary"
                    onClick={() => removeClass(c.id)}
                  >
                    Удалить
                  </button>
                </div>
              ))}
            </div>
          )
        })}

        <form className="gym-form" onSubmit={addClass}>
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
              placeholder="Например, группа для начинающих"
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

          <button type="submit">Добавить занятие</button>
        </form>
      </section>

      <section className="gym-section">
        <div className="gym-section-head">
          <h2>Тарифы</h2>
        </div>

        {plans.length === 0 && (
          <p className="gym-muted">
            Добавьте тариф в разделе «Мои абонементы».
          </p>
        )}

        <div className="tariff-grid">
          {plans.map(p => (
            <article className="tariff-card" key={p.id}>
              <h3>{p.name}</h3>

              <div className="tariff-price">
                {Number(p.price).toLocaleString('ru-RU')} ₸
              </div>

              <p>✓ {p.lessons} занятий</p>
              <p>✓ Срок: {p.days} дней</p>
            </article>
          ))}
        </div>
      </section>

    </div>
  )
}