import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import ProductCard from '../components/ProductCard.jsx'

const SORT_OPTIONS = [
  { value: 'popular', label: 'По популярности' },
  { value: 'price_asc', label: 'Сначала дешёвые' },
  { value: 'price_desc', label: 'Сначала дорогие' },
  { value: 'rating', label: 'По рейтингу' },
  { value: 'new', label: 'Сначала новые' },
]

export default function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [data, setData] = useState({ items: [], total: 0, page: 1, page_size: 12 })
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState(params.get('search') || '')

  const category = params.get('category') || ''
  const brand = params.get('brand') || ''
  const sort = params.get('sort') || 'popular'
  const search = params.get('search') || ''
  const page = parseInt(params.get('page') || '1', 10)

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {})
    api.brands().then(setBrands).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    api.products({ category, brand, sort, search, page, page_size: 12 })
      .then(setData)
      .catch(() => setData({ items: [], total: 0, page: 1, page_size: 12 }))
      .finally(() => setLoading(false))
  }, [category, brand, sort, search, page])

  function update(patch) {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    if (!('page' in patch)) next.delete('page') // сброс страницы при смене фильтра
    setParams(next)
  }

  function submitSearch(e) {
    e.preventDefault()
    update({ search: searchInput })
  }

  const totalPages = Math.ceil(data.total / data.page_size) || 1
  const activeCat = categories.find((c) => c.slug === category)

  return (
    <div>
      {/* Главный баннер */}
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <h1>Бытовая техника для дома</h1>
            <p>Холодильники, стиральные машины, телевизоры и&nbsp;многое другое с&nbsp;доставкой по&nbsp;всей России.</p>
            <form className="hero-search" onSubmit={submitSearch}>
              <input
                type="text"
                placeholder="Поиск по каталогу…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <button className="btn btn-accent" type="submit">Найти</button>
            </form>
          </div>
        </div>
      </section>

      {/* Плитки категорий */}
      <div className="container">
        <div className="category-tiles">
          <button
            className={'category-tile' + (!category ? ' active' : '')}
            onClick={() => update({ category: '' })}
          >
            <span className="cat-icon">🏠</span>
            <span>Все товары</span>
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={'category-tile' + (category === c.slug ? ' active' : '')}
              onClick={() => update({ category: c.slug })}
            >
              <span className="cat-icon">{c.icon}</span>
              <span>{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Основной блок: фильтры + товары */}
      <div className="container catalog-layout">
        <aside className="filters card">
          <h3>Фильтры</h3>

          <div className="filter-group">
            <label>Бренд</label>
            <select value={brand} onChange={(e) => update({ brand: e.target.value })}>
              <option value="">Все бренды</option>
              {brands.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          {(brand || category || search) && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setSearchInput(''); setParams(new URLSearchParams()) }}>
              Сбросить фильтры
            </button>
          )}
        </aside>

        <section className="catalog-main">
          <div className="catalog-toolbar">
            <div className="catalog-title">
              <h2>{activeCat ? activeCat.name : 'Каталог товаров'}</h2>
              <span className="muted">{search ? `Поиск: «${search}» · ` : ''}Найдено: {data.total}</span>
            </div>
            <select className="sort-select" value={sort} onChange={(e) => update({ sort: e.target.value })}>
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="loader">Загрузка товаров…</div>
          ) : data.items.length === 0 ? (
            <div className="empty">😕 По вашему запросу ничего не найдено</div>
          ) : (
            <div className="product-grid">
              {data.items.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => update({ page: page - 1 })}>← Назад</button>
              <span className="page-info">Страница {page} из {totalPages}</span>
              <button className="btn btn-ghost btn-sm" disabled={page >= totalPages} onClick={() => update({ page: page + 1 })}>Вперёд →</button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
