import { Link } from 'react-router-dom'
import { formatPrice } from '../utils'
import { useCart } from '../context/CartContext.jsx'
import ProductImage from './ProductImage.jsx'
import Rating from './Rating.jsx'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const hasDiscount = product.old_price && product.old_price > product.price

  return (
    <div className="card product-card">
      <Link to={`/product/${product.id}`} className="product-card-img">
        <ProductImage product={product} />
        {hasDiscount && <span className="discount-badge">−{Math.round((1 - product.price / product.old_price) * 100)}%</span>}
      </Link>
      <div className="product-card-body">
        <div className="product-brand">{product.brand}</div>
        <Link to={`/product/${product.id}`} className="product-name">{product.name}</Link>
        <Rating value={product.rating} />
        <div className="product-card-footer">
          <div className="price-block">
            <span className="price">{formatPrice(product.price)}</span>
            {hasDiscount && <span className="price-old">{formatPrice(product.old_price)}</span>}
          </div>
          <button
            className="btn btn-primary btn-sm"
            disabled={product.stock <= 0}
            onClick={() => addItem(product)}
          >
            {product.stock > 0 ? 'В корзину' : 'Нет в наличии'}
          </button>
        </div>
      </div>
    </div>
  )
}
