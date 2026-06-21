import { useState } from 'react'

// Изображение товара. Если ссылки нет или картинка не загрузилась —
// показываем стилизованную плашку с эмодзи категории (работает офлайн).
export default function ProductImage({ product }) {
  const [failed, setFailed] = useState(false)
  const icon = product.category?.icon || '📦'

  if (!product.image_url || failed) {
    return (
      <div className="img-placeholder">
        <span className="img-placeholder-icon">{icon}</span>
      </div>
    )
  }
  return (
    <img
      src={product.image_url}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
