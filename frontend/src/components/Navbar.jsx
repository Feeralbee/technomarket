import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">Техно<b>Маркет</b></span>
        </Link>

        <nav className="nav-links">
          <Link to="/">Каталог</Link>
          {user && <Link to="/orders">Мои заказы</Link>}
          {user?.is_admin && <Link to="/admin" className="nav-admin">Админ-панель</Link>}
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="cart-link" title="Корзина">
            🛒
            {count > 0 && <span className="cart-badge">{count}</span>}
          </Link>

          {user ? (
            <div className="user-box">
              <span className="user-name">{user.full_name}</span>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Выйти</button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Войти</Link>
          )}
        </div>
      </div>
    </header>
  )
}
