// Звёздный рейтинг товара
export default function Rating({ value = 0 }) {
  const full = Math.round(value)
  return (
    <div className="rating" title={`Рейтинг: ${value}`}>
      <span className="stars">
        {'★'.repeat(full)}
        <span className="stars-empty">{'★'.repeat(5 - full)}</span>
      </span>
      <span className="rating-value">{value.toFixed(1)}</span>
    </div>
  )
}
