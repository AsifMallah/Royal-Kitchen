export function formatPrice(value) {
  if (value == null || !Number.isFinite(value)) return 'Price on WhatsApp'
  return `Rs. ${value.toLocaleString('en-PK')}`
}

export function sanitizeText(value, maxLen = 160) {
  if (typeof value !== 'string') return ''
  return value
    // Strip ASCII control characters (keep space)
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen)
}

export function orderMessage(items = [], details = {}) {
  const safeItems = Array.isArray(items)
    ? items.filter((item) => item && item.qty > 0 && item.name)
    : []

  if (!safeItems.length) {
    return 'Hello Royal Kitchen! I would like to ask about your menu and delivery details.'
  }

  const lines = safeItems.map(({ name, qty, price }) => {
    const unit = qty > 1 ? 'Packs' : 'Pack'
    const priceNote =
      price != null && Number.isFinite(price)
        ? ` (${formatPrice(price * qty)})`
        : ' (price to be confirmed)'
    return `- ${sanitizeText(String(name), 120)} — ${qty} ${unit}${priceNote}`
  })

  const total = safeItems.reduce(
    (sum, item) => sum + (Number.isFinite(item.price) ? item.price : 0) * item.qty,
    0
  )
  const open = safeItems.some((item) => item.price == null || !Number.isFinite(item.price))
  const summary = !open
    ? `Total: ${formatPrice(total)}`
    : total > 0
      ? `Subtotal: ${formatPrice(total)} (plus items to be confirmed)`
      : 'Total: to be confirmed'

  const detailLines = []
  const customerName = sanitizeText(details.name, 80)
  const address = sanitizeText(details.address, 180)
  const date = sanitizeText(details.date, 40)
  const notes = sanitizeText(details.notes, 240)

  if (customerName) detailLines.push(`Name: ${customerName}`)
  if (address) detailLines.push(`Area / Address: ${address}`)
  if (date) detailLines.push(`Preferred Date: ${date}`)
  if (notes) detailLines.push(`Notes: ${notes}`)

  const parts = [
    'Hello Royal Kitchen! I would like to place an order:',
    '',
    lines.join('\n'),
    '',
    summary,
  ]

  if (detailLines.length) {
    parts.push('', 'Customer details:', detailLines.join('\n'))
  }

  parts.push('', 'Please confirm my order and delivery details.')
  return parts.join('\n')
}

export function waLink(number, text = '') {
  const digits = String(number ?? '').replace(/\D/g, '')
  if (!digits) return '#'
  const safeText = typeof text === 'string' ? text : ''
  return `https://wa.me/${digits}?text=${encodeURIComponent(safeText)}`
}
