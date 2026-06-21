import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { formatPrice } from '../utils'

export default function CheckoutPage() {
  const { items, total, clear } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    customer_name: user?.full_name || '',
    phone: '',
    address: '',
    comment: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(null)

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const order = await api.createOrder({
        ...form,
        items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
      })
      clear()
      setDone(order)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="container">
        <div className="empty-page">
          <div className="empty-icon">✅</div>
          <h2>Заказ №{done.id} оформлен!</h2>
          <p>Сумма заказа: <b>{formatPrice(done.total)}</b>. Менеджер свяжется с вами для подтверждения.</p>
          <div className="actions-row">
            <button className="btn btn-primary" onClick={() => navigate('/orders')}>Мои заказы</button>
            <button className="btn btn-ghost" onClick={() => navigate('/')}>В каталог</button>
          </div>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="empty-page">
          <div className="empty-icon">🛒</div>
          <h2>Корзина пуста</h2>
          <button className="btn btn-primary" onClick={() => navigate('/')}>В каталог</button>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <h1 className="page-title">Оформление заказа</h1>
      <div className="checkout-layout">
        <form className="checkout-form card" onSubmit={submit}>
          <h3>Данные получателя</h3>
          {error && <div className="alert alert-error">{error}</div>}

          <label>ФИО получателя
            <input value={form.customer_name} onChange={(e) => set('customer_name', e.target.value)} required minLength={2} />
          </label>
          <label>Телефон
            <input value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+7 (___) ___-__-__" required />
          </label>
          <label>Адрес доставки
            <input value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Город, улица, дом, квартира" required minLength={5} />
          </label>
          <label>Комментарий к заказу
            <textarea value={form.comment} onChange={(e) => set('comment', e.target.value)} rows={3} placeholder="Необязательно" />
          </label>

          <button className="btn btn-accent btn-block" type="submit" disabled={submitting}>
            {submitting ? 'Оформляем…' : `Подтвердить заказ · ${formatPrice(total)}`}
          </button>
        </form>

        <aside className="checkout-summary card">
          <h3>Ваш заказ</h3>
          {items.map((i) => (
            <div className="summary-line" key={i.id}>
              <span>{i.icon} {i.name} × {i.quantity}</span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="summary-total">
            <span>Итого</span>
            <span>{formatPrice(total)}</span>
          </div>
        </aside>
      </div>
    </div>
  )
}
