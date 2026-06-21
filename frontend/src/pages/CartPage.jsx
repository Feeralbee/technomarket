import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { formatPrice } from '../utils'

export default function CartPage() {
  const { items, setQuantity, removeItem, total } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="empty-page">
          <div className="empty-icon">🛒</div>
          <h2>Корзина пуста</h2>
          <p>Добавьте товары из каталога, чтобы оформить заказ.</p>
          <Link to="/" className="btn btn-primary">Перейти в каталог</Link>
        </div>
      </div>
    )
  }

  function goCheckout() {
    if (!user) navigate('/login?next=/checkout')
    else navigate('/checkout')
  }

  return (
    <div className="container">
      <h1 className="page-title">Корзина</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map((i) => (
            <div className="cart-item card" key={i.id}>
              <div className="cart-item-icon">{i.icon}</div>
              <div className="cart-item-info">
                <Link to={`/product/${i.id}`} className="cart-item-name">{i.name}</Link>
                <div className="muted">{i.brand}</div>
              </div>
              <div className="qty">
                <button onClick={() => setQuantity(i.id, i.quantity - 1)}>−</button>
                <span>{i.quantity}</span>
                <button onClick={() => setQuantity(i.id, i.quantity + 1)}>+</button>
              </div>
              <div className="cart-item-price">{formatPrice(i.price * i.quantity)}</div>
              <button className="cart-item-remove" onClick={() => removeItem(i.id)} title="Удалить">✕</button>
            </div>
          ))}
        </div>

        <aside className="cart-summary card">
          <h3>Итого</h3>
          <div className="summary-row">
            <span>Товары ({items.reduce((s, i) => s + i.quantity, 0)} шт.)</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="summary-row">
            <span>Доставка</span>
            <span className="free">Бесплатно</span>
          </div>
          <div className="summary-total">
            <span>К оплате</span>
            <span>{formatPrice(total)}</span>
          </div>
          <button className="btn btn-accent btn-block" onClick={goCheckout}>Оформить заказ</button>
          <Link to="/" className="btn btn-ghost btn-block">Продолжить покупки</Link>
        </aside>
      </div>
    </div>
  )
}
