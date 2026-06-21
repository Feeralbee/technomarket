// Форматирование цены в рублях: 64990 -> "64 990 ₽"
export function formatPrice(value) {
  return new Intl.NumberFormat('ru-RU').format(Math.round(value)) + ' ₽'
}

// Подписи статусов заказа
export const ORDER_STATUS_LABELS = {
  new: 'Новый',
  processing: 'В обработке',
  shipped: 'Отправлен',
  delivered: 'Доставлен',
  cancelled: 'Отменён',
}

// Цвет бейджа статуса (класс CSS)
export const ORDER_STATUS_CLASS = {
  new: 'badge-blue',
  processing: 'badge-orange',
  shipped: 'badge-purple',
  delivered: 'badge-green',
  cancelled: 'badge-red',
}

export function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

// Разбор характеристик товара (JSON-строка -> массив пар)
export function parseSpecs(specs) {
  if (!specs) return []
  try {
    const obj = JSON.parse(specs)
    return Object.entries(obj)
  } catch {
    return []
  }
}
