import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { formatPrice, parseSpecs } from '../utils'
import { useCart } from '../context/CartContext.jsx'
import ProductImage from '../components/ProductImage.jsx'
import Rating from '../components/Rating.jsx'

export default function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [qty, setQty] = useState(1)
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)

  useEffect(() => {
    setProduct(null)
    api.product(id)
      .then(setProduct)
      .catch((e) => setError(e.message))
  }, [id])

  if (error) return <div className="container"><div className="empty">{error}</div></div>
  if (!product) return <div className="container"><div className="loader">Загрузка…</div></div>

  const specs = parseSpecs(product.specs)
  const hasDiscount = product.old_price && product.old_price > product.price

  function handleAdd() {
    addItem(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="container">
      <div className="breadcrumbs">
        <Link to="/">Каталог</Link>
        {product.category && <> / <Link to={`/?category=${product.category.slug}`}>{product.category.name}</Link></>}
        <> / <span>{product.name}</span></>
      </div>

      <div className="product-detail">
        <div className="product-detail-img card">
          <ProductImage product={product} />
        </div>

        <div className="product-detail-info">
          <div className="product-brand">{product.brand}</div>
          <h1>{product.name}</h1>
          <Rating value={product.rating} />
          <p className="product-desc">{product.description}</p>

          <div className="buy-box card">
            <div className="price-block big">
              <span className="price">{formatPrice(product.price)}</span>
              {hasDiscount && <span className="price-old">{formatPrice(product.old_price)}</span>}
            </div>
            <div className={'stock ' + (product.stock > 0 ? 'in' : 'out')}>
              {product.stock > 0 ? `✓ В наличии: ${product.stock} шт.` : '✗ Нет в наличии'}
            </div>

            {product.stock > 0 && (
              <div className="buy-controls">
                <div className="qty">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))}>+</button>
                </div>
                <button className="btn btn-accent" onClick={handleAdd}>
                  {added ? '✓ Добавлено' : 'Добавить в корзину'}
                </button>
                <button className="btn btn-primary" onClick={() => { addItem(product, qty); navigate('/cart') }}>
                  Купить сейчас
                </button>
              </div>
            )}
          </div>

          {specs.length > 0 && (
            <div className="specs">
              <h3>Характеристики</h3>
              <table>
                <tbody>
                  {specs.map(([k, v]) => (
                    <tr key={k}><td className="spec-key">{k}</td><td className="spec-val">{v}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
