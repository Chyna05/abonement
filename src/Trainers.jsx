import { useState } from 'react'
import './trainers.css'

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch {
    return []
  }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

const TRAINERS = 'boxing-trainers'
const BOOKINGS = 'boxing-bookings'

export default function Trainers() {
  const [trainers, setTrainers] = useState(() => read(TRAINERS))
  const [bookings, setBookings] = useState(() => read(BOOKINGS))
  const [selected, setSelected] = useState(null)
  const [adding, setAdding] = useState(false)

  const [form, setForm] = useState({
    name: '',
    experience: '',
    specialization: '',
    bio: '',
    career: ''
  })

  const [booking, setBooking] = useState({
    client: '',
    date: '',
    time: ''
  })

  const trainer = trainers.find(t => t.id === selected)

  function update(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function addTrainer(e) {
    e.preventDefault()

    const newTrainer = {
      ...form,
      name: form.name.trim(),
      id: crypto.randomUUID()
    }

    if (!newTrainer.name) return

    const next = [...trainers, newTrainer]

    save(TRAINERS, next)
    setTrainers(next)
    setSelected(newTrainer.id)
    setAdding(false)

    setForm({
      name: '',
      experience: '',
      specialization: '',
      bio: '',
      career: ''
    })
  }

  function addBooking(e) {
    e.preventDefault()
    if (!booking.client.trim() || !trainer) return

    const newBooking = {
      ...booking,
      client: booking.client.trim(),
      trainerId: trainer.id,
      id: crypto.randomUUID()
    }

    const next = [...bookings, newBooking]

    save(BOOKINGS, next)
    setBookings(next)
    setBooking({ client: '', date: '', time: '' })
  }

  function cancelBooking(id) {
    if (!confirm('Отменить запись?')) return

    const next = bookings.filter(b => b.id !== id)

    save(BOOKINGS, next)
    setBookings(next)
  }

  const trainerBookings = bookings
    .filter(b => b.trainerId === selected)
    .sort((a, b) =>
      `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
    )

  return (
    <div className="trainers-page">
      <div className="trainers-head">
        <div>
          <h1>Тренеры</h1>
          <p>Команда боксёрского клуба</p>
        </div>

        <button onClick={() => setAdding(!adding)}>
          {adding ? 'Отмена' : '+ Тренер'}
        </button>
      </div>

      {adding && (
        <form className="trainer-box" onSubmit={addTrainer}>
          <h2>Новый тренер</h2>

          <label>
            Имя и фамилия
            <input
              required
              value={form.name}
              onChange={e => update('name', e.target.value)}
            />
          </label>

          <label>
            Опыт работы, лет
            <input
              type="number"
              min="0"
              value={form.experience}
              onChange={e => update('experience', e.target.value)}
            />
          </label>

          <label>
            Специализация
            <input
              placeholder="Например, детские группы"
              value={form.specialization}
              onChange={e => update('specialization', e.target.value)}
            />
          </label>

          <label>
            Биография
            <textarea
              value={form.bio}
              onChange={e => update('bio', e.target.value)}
            />
          </label>

          <label>
            Карьера и достижения
            <textarea
              value={form.career}
              onChange={e => update('career', e.target.value)}
            />
          </label>

          <button type="submit">Сохранить тренера</button>
        </form>
      )}

      <div className="trainer-grid">
        {trainers.map(t => (
          <button
            key={t.id}
            className={`trainer-card ${
              selected === t.id ? 'chosen' : ''
            }`}
            onClick={() => setSelected(t.id)}
          >
            <div className="trainer-avatar">
              {t.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
            </div>

            <strong>{t.name}</strong>

            <span>{t.specialization || 'Тренер клуба'}</span>

            <small>Опыт: {t.experience || 0} лет</small>
          </button>
        ))}
      </div>

      {!trainers.length && (
        <p>Добавьте первого тренера клуба.</p>
      )}

      {trainer && (
        <>
          <section className="trainer-box">
            <h2>{trainer.name}</h2>

            <p>
              <b>Специализация</b>
              <br />
              {trainer.specialization || 'Не указана'}
            </p>

            <h3>Биография</h3>
            <p className="trainer-text">
              {trainer.bio || 'Не заполнена'}
            </p>

            <h3>Карьера и достижения</h3>
            <p className="trainer-text">
              {trainer.career || 'Не заполнены'}
            </p>
          </section>

          <section className="trainer-box">
            <h2>Записи к тренеру</h2>

            <p>Всего записей: {trainerBookings.length}</p>

            {trainerBookings.map(b => (
              <div className="booking-row" key={b.id}>
                <div>
                  <strong>{b.client}</strong>
                  <div>
                    {b.date.split('-').reverse().join('.')} · {b.time}
                  </div>
                </div>

                <button
                  className="cancel-booking"
                  onClick={() => cancelBooking(b.id)}
                >
                  Отменить
                </button>
              </div>
            ))}

            {!trainerBookings.length && <p>Записей пока нет.</p>}

            <form onSubmit={addBooking}>
              <h3>Новая запись</h3>

              <label>
                Имя клиента
                <input
                  required
                  value={booking.client}
                  onChange={e => setBooking({
                    ...booking,
                    client: e.target.value
                  })}
                />
              </label>

              <div className="booking-fields">
                <label>
                  Дата
                  <input
                    type="date"
                    required
                    value={booking.date}
                    onChange={e => setBooking({
                      ...booking,
                      date: e.target.value
                    })}
                  />
                </label>

                <label>
                  Время
                  <input
                    type="time"
                    required
                    value={booking.time}
                    onChange={e => setBooking({
                      ...booking,
                      time: e.target.value
                    })}
                  />
                </label>
              </div>

              <button type="submit">Добавить запись</button>
            </form>
          </section>
        </>
      )}
    </div>
  )
}