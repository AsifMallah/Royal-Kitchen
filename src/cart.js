export const CART_KEY = 'rk-cart'
export const MAX_QTY = 99

const DIGITS_ONLY = /^\d+$/

export function clampQty(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.max(0, Math.min(MAX_QTY, Math.trunc(num)))
}

export function parseCartKey(key, products) {
  if (typeof key !== 'string') return null
  const parts = key.split('|')
  if (parts.length !== 2) return null
  const [id, sizeIdxRaw] = parts
  if (!DIGITS_ONLY.test(sizeIdxRaw)) return null
  const sizeIdx = Number(sizeIdxRaw)
  const product = products.find((p) => p.id === id)
  if (!product) return null
  if (!Object.prototype.hasOwnProperty.call(product.sizes, sizeIdx)) return null
  const sizeEntry = product.sizes[sizeIdx]
  if (!Array.isArray(sizeEntry)) return null
  return { product, sizeIdx, size: sizeEntry[0], price: sizeEntry[1] }
}

export function sanitizeCart(raw, products) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const clean = {}
  for (const [key, value] of Object.entries(raw)) {
    if (!parseCartKey(key, products)) continue
    if (typeof value !== 'number' || !Number.isInteger(value)) continue
    const qty = clampQty(value)
    if (qty > 0) clean[key] = qty
  }
  return clean
}

export function loadCart(products) {
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (!raw) return {}
    return sanitizeCart(JSON.parse(raw), products)
  } catch {
    return {}
  }
}

export function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function getCartSummary(cart, products) {
  const items = []
  let count = 0
  let total = 0
  let hasOpenPrices = false

  for (const [key, rawQty] of Object.entries(cart)) {
    const parsed = parseCartKey(key, products)
    const qty = clampQty(rawQty)
    if (!parsed || qty < 1) continue
    const { product, size, price } = parsed
    items.push({
      id: key,
      productId: product.id,
      name: `${product.name} (${size})`,
      productName: product.name,
      size,
      price,
      qty,
      cat: product.cat,
      image: product.photo || product.image,
      fallbackImage: product.image,
    })
    count += qty
    if (price != null && Number.isFinite(price)) {
      total += price * qty
    } else {
      hasOpenPrices = true
    }
  }

  return { items, count, total, hasOpenPrices }
}

export function parseRoute(hash, categoryCount) {
  const raw = (typeof hash === 'string' ? hash : '').split('?')[0]
  const trimmed = raw.replace(/^#/, '').replace(/^\/+/, '').replace(/\/+$/, '')

  if (!trimmed) return { page: 'home', id: undefined }

  const parts = trimmed.split('/')
  const page = parts[0].toLowerCase()
  const rest = parts[1]

  if (page === 'shop') {
    if (rest === undefined && parts.length === 1) {
      return { page: 'shop', id: undefined }
    }
    if (parts.length === 2 && DIGITS_ONLY.test(rest)) {
      const catId = Number(rest)
      if (catId >= 0 && catId < categoryCount) {
        return { page: 'shop', id: catId }
      }
    }
    return { page: 'notfound', id: undefined }
  }

  if (page === 'product' && parts.length === 2 && rest) {
    return { page: 'product', id: decodeSafe(rest) }
  }

  if (page === 'contact' && parts.length === 1) {
    return { page: 'contact', id: undefined }
  }

  return { page: 'notfound', id: undefined }
}

function decodeSafe(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
