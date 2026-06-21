import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { formatPrice, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_CLASS } from '../utils'

export default function OrdersPage() {
  const [orders, setOrders] = useState(null)

  useEffect(() => {
    api.myOrders().then(setOrders).catch(() => setOrders([]))
  }, [])

  if (!orders) return <div className="container"><div className="loader">Загрузка…</div></div>

  if (orders.length === 0) {
    return (
      <div className="container">
        <div className="empty-page">
          <div className="empty-icon">📦</div>
          <h2>У вас пока нет заказов</h2>
          <Link to="/" className="btn btn-primary">Перейти в каталог</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <h1 className="page-title">Мои заказы</h1>
      <div className="orders-list">
        {orders.map((o) => (
          <div className="order-card card" key={o.id}>
            <div className="order-head">
              <div>
                <b>Заказ №{o.id}</b>
                <span className="muted"> от {formatDate(o.created_at)}</span>
              </div>
              <span className={'badge ' + ORDER_STATUS_CLASS[o.status]}>{ORDER_STATUS_LABELS[o.status]}</span>
            </div>
            <div className="order-items">
              {o.items.map((it) => (
                <div className="summary-line" key={it.id}>
                  <span>{it.product_name} × {it.quantity}</span>
                  <span>{formatPrice(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="order-foot">
              <span className="muted">Доставка: {o.address}</span>
              <b className="order-total">{formatPrice(o.total)}</b>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
