import { useEffect, useState } from 'react'
import { api } from '../api'
import { formatPrice, formatDate, ORDER_STATUS_LABELS } from '../utils'

const STATUSES = ['new', 'processing', 'shipped', 'delivered', 'cancelled']

const EMPTY_PRODUCT = {
  name: '', brand: '', price: '', old_price: '', stock: '', rating: '',
  description: '', specs: '', image_url: '', is_active: true, category_id: '',
}

export default function AdminPage() {
  const [tab, setTab] = useState('dashboard')
  const [stats, setStats] = useState(null)
  const [categories, setCategories] = useState([])

  useEffect(() => {
    api.adminStats().then(setStats).catch(() => {})
    api.categories().then(setCategories).catch(() => {})
  }, [])

  return (
    <div className="container">
      <h1 className="page-title">Панель администратора</h1>

      {stats && (
        <div className="stats-grid">
          <StatCard icon="📦" label="Товаров" value={stats.products} />
          <StatCard icon="🧾" label="Заказов" value={stats.orders} accent />
          <StatCard icon="🆕" label="Новых заказов" value={stats.orders_new} />
          <StatCard icon="👤" label="Пользователей" value={stats.users} />
          <StatCard icon="💰" label="Выручка" value={formatPrice(stats.revenue)} accent />
        </div>
      )}

      <div className="tabs">
        <button className={'tab' + (tab === 'dashboard' ? ' active' : '')} onClick={() => setTab('dashboard')}>Обзор</button>
        <button className={'tab' + (tab === 'products' ? ' active' : '')} onClick={() => setTab('products')}>Товары</button>
        <button className={'tab' + (tab === 'orders' ? ' active' : '')} onClick={() => setTab('orders')}>Заказы</button>
      </div>

      {tab === 'dashboard' && (
        <div className="card admin-welcome">
          <h3>Добро пожаловать в панель управления</h3>
          <p>Здесь вы можете управлять каталогом товаров и обрабатывать заказы покупателей.
            Используйте вкладки выше для перехода к нужному разделу.</p>
        </div>
      )}
      {tab === 'products' && <ProductsTab categories={categories} onChange={() => api.adminStats().then(setStats)} />}
      {tab === 'orders' && <OrdersTab onChange={() => api.adminStats().then(setStats)} />}
    </div>
  )
}

function StatCard({ icon, label, value, accent }) {
  return (
    <div className={'stat-card card' + (accent ? ' accent' : '')}>
      <div className="stat-icon">{icon}</div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  )
}

function ProductsTab({ categories, onChange }) {
  const [products, setProducts] = useState([])
  const [editing, setEditing] = useState(null) // объект формы или null
  const [error, setError] = useState('')

  function reload() {
    api.adminProducts().then(setProducts).catch(() => {})
  }
  useEffect(reload, [])

  function startCreate() {
    setError('')
    setEditing({ ...EMPTY_PRODUCT, category_id: categories[0]?.id || '' })
  }
  function startEdit(p) {
    setError('')
    setEditing({
      id: p.id, name: p.name, brand: p.brand, price: p.price, old_price: p.old_price,
      stock: p.stock, rating: p.rating, description: p.description, specs: p.specs,
      image_url: p.image_url, is_active: p.is_active, category_id: p.category_id,
    })
  }

  async function save(e) {
    e.preventDefault()
    setError('')
    const payload = {
      name: editing.name,
      brand: editing.brand,
      description: editing.description,
      specs: editing.specs,
      image_url: editing.image_url,
      is_active: editing.is_active,
      category_id: Number(editing.category_id),
      price: Number(editing.price),
      old_price: Number(editing.old_price) || 0,
      stock: Number(editing.stock) || 0,
      rating: Number(editing.rating) || 0,
    }
    try {
      if (editing.id) await api.adminUpdateProduct(editing.id, payload)
      else await api.adminCreateProduct(payload)
      setEditing(null)
      reload()
      onChange?.()
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(p) {
    if (!confirm(`Удалить товар «${p.name}»?`)) return
    await api.adminDeleteProduct(p.id)
    reload()
    onChange?.()
  }

  function setField(field, value) {
    setEditing((e) => ({ ...e, [field]: value }))
  }

  return (
    <div>
      <div className="admin-toolbar">
        <h3>Каталог ({products.length})</h3>
        <button className="btn btn-primary btn-sm" onClick={startCreate}>+ Добавить товар</button>
      </div>

      {editing && (
        <form className="card admin-form" onSubmit={save}>
          <h4>{editing.id ? `Редактирование товара #${editing.id}` : 'Новый товар'}</h4>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-grid">
            <label className="col-2">Название
              <input value={editing.name} onChange={(e) => setField('name', e.target.value)} required />
            </label>
            <label>Категория
              <select value={editing.category_id} onChange={(e) => setField('category_id', e.target.value)} required>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
              </select>
            </label>
            <label>Бренд
              <input value={editing.brand} onChange={(e) => setField('brand', e.target.value)} />
            </label>
            <label>Цена, ₽
              <input type="number" value={editing.price} onChange={(e) => setField('price', e.target.value)} required min="1" />
            </label>
            <label>Старая цена, ₽
              <input type="number" value={editing.old_price} onChange={(e) => setField('old_price', e.target.value)} min="0" />
            </label>
            <label>Остаток, шт.
              <input type="number" value={editing.stock} onChange={(e) => setField('stock', e.target.value)} min="0" />
            </label>
            <label>Рейтинг (0–5)
              <input type="number" step="0.1" value={editing.rating} onChange={(e) => setField('rating', e.target.value)} min="0" max="5" />
            </label>
            <label className="col-3">Описание
              <textarea rows={2} value={editing.description} onChange={(e) => setField('description', e.target.value)} />
            </label>
            <label className="col-3">Характеристики (JSON)
              <textarea rows={2} value={editing.specs} onChange={(e) => setField('specs', e.target.value)}
                placeholder='{"Объём": "300 л", "Класс": "A++"}' />
            </label>
            <label className="checkbox-label">
              <input type="checkbox" checked={editing.is_active} onChange={(e) => setField('is_active', e.target.checked)} />
              В продаже
            </label>
          </div>
          <div className="actions-row">
            <button className="btn btn-primary" type="submit">Сохранить</button>
            <button className="btn btn-ghost" type="button" onClick={() => setEditing(null)}>Отмена</button>
          </div>
        </form>
      )}

      <div className="table-wrap card">
        <table className="data-table">
          <thead>
            <tr><th>#</th><th>Название</th><th>Категория</th><th>Цена</th><th>Остаток</th><th>Статус</th><th></th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td><b>{p.name}</b><div className="muted">{p.brand}</div></td>
                <td>{p.category?.icon} {p.category?.name}</td>
                <td>{formatPrice(p.price)}</td>
                <td>{p.stock}</td>
                <td>{p.is_active ? <span className="badge badge-green">В продаже</span> : <span className="badge badge-red">Скрыт</span>}</td>
                <td className="row-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => startEdit(p)}>✏️</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => remove(p)}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function OrdersTab({ onChange }) {
  const [orders, setOrders] = useState([])

  function reload() {
    api.adminOrders().then(setOrders).catch(() => {})
  }
  useEffect(reload, [])

  async function changeStatus(id, status) {
    await api.adminUpdateOrderStatus(id, status)
    reload()
    onChange?.()
  }

  return (
    <div className="table-wrap card">
      <table className="data-table">
        <thead>
          <tr><th>№</th><th>Дата</th><th>Покупатель</th><th>Состав</th><th>Сумма</th><th>Статус</th></tr>
        </thead>
        <tbody>
          {orders.length === 0 && <tr><td colSpan={6} className="muted center">Заказов пока нет</td></tr>}
          {orders.map((o) => (
            <tr key={o.id}>
              <td>{o.id}</td>
              <td className="nowrap">{formatDate(o.created_at)}</td>
              <td>{o.customer_name}<div className="muted">{o.phone}</div></td>
              <td className="cell-items">
                {o.items.map((it) => <div key={it.id}>{it.product_name} × {it.quantity}</div>)}
              </td>
              <td className="nowrap"><b>{formatPrice(o.total)}</b></td>
              <td>
                <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)} className="status-select">
                  {STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
