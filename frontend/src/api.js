// Клиент REST API. Базовый путь /api проксируется Vite на бэкенд FastAPI.
const BASE = '/api'
const TOKEN_KEY = 'tm_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

function cleanParams(params = {}) {
  const out = {}
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') out[k] = v
  }
  return out
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (auth) {
    const token = getToken()
    if (token) headers['Authorization'] = 'Bearer ' + token
  }
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    let detail = `Ошибка ${res.status}`
    try {
      const data = await res.json()
      if (data.detail) detail = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)
    } catch { /* тело не JSON */ }
    throw new Error(detail)
  }
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  // Каталог
  categories: () => request('/categories'),
  brands: () => request('/brands'),
  products: (params) => request('/products?' + new URLSearchParams(cleanParams(params))),
  product: (id) => request('/products/' + id),

  // Авторизация
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  register: (data) => request('/auth/register', { method: 'POST', body: data }),
  me: () => request('/auth/me', { auth: true }),

  // Заказы покупателя
  createOrder: (data) => request('/orders', { method: 'POST', body: data, auth: true }),
  myOrders: () => request('/orders', { auth: true }),

  // Администрирование
  adminStats: () => request('/admin/stats', { auth: true }),
  adminProducts: () => request('/admin/products', { auth: true }),
  adminCreateProduct: (d) => request('/admin/products', { method: 'POST', body: d, auth: true }),
  adminUpdateProduct: (id, d) => request('/admin/products/' + id, { method: 'PUT', body: d, auth: true }),
  adminDeleteProduct: (id) => request('/admin/products/' + id, { method: 'DELETE', auth: true }),
  adminOrders: () => request('/admin/orders', { auth: true }),
  adminUpdateOrderStatus: (id, status) =>
    request('/admin/orders/' + id, { method: 'PATCH', body: { status }, auth: true }),
}
