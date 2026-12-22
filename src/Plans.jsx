import { useState } from 'react'
import { loadPlans, savePlans } from './plans'

export default function Plans() {
  const [plans, setPlans] = useState(loadPlans)
  const [name, setName] = useState('')
  const [lessons, setLessons] = useState(8)
  const [days, setDays] = useState(30)
  const [price, setPrice] = useState('')

  function update(next) {
    setPlans(next)
    savePlans(next)
  }

  function add(e) {
    e.preventDefault()
    if (!name.trim()) return
    update([
      ...plans,
      {
        id: Date.now(),
        name: name.trim(),
        lessons: Math.max(1, Number(lessons) || 1),
        days: Math.max(1, Number(days) || 1),
        price: Number(price) || 0,
      },
    ])
    setName('')
    setLessons(8)
    setDays(30)
    setPrice('')
  }

  function remove(id) {
    if (
      confirm(
        'Удалить этот вид абонемента? Уже выданные клиентам абонементы не изменятся.'
      )
    ) {
      update(plans.filter((p) => p.id !== id))
    }
  }

  return (
    <div className="app">
      <h1>Мои абонементы</h1>

      <form className="card form" onSubmit={add}>
        <h2>Новый вид абонемента</h2>
        <label>
          Название
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Например, Стандарт"
          />
        </label>
        <label>
          Сколько занятий
          <input
            type="number"
            min="1"
            value={lessons}
            onChange={(e) => setLessons(e.target.value)}
          />
        </label>
        <label>
          Срок действия (дней)
          <input
            type="number"
            min="1"
            value={days}
            onChange={(e) => setDays(e.target.value)}
          />
        </label>
        <label>
          Цена, ₸
          <input
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="25000"
          />
        </label>
        <button type="submit">Добавить</button>
      </form>

      <h2>Список ({plans.length})</h2>
      {plans.length === 0 && (
        <p className="muted">
          Пока пусто. Добавьте первый вид абонемента, и он появится в форме
          нового клиента.
        </p>
      )}

      {plans.map((p) => (
        <div className="card client" key={p.id}>
          <div>
            <strong>{p.name}</strong>
            <div className="muted">
              {p.lessons} занятий · {p.days} дн.
              {p.price > 0 && ` · ${p.price.toLocaleString('ru-RU')} ₸`}
            </div>
          </div>
          <div className="actions">
            <button className="ghost" onClick={() => remove(p.id)}>
              Удалить
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}