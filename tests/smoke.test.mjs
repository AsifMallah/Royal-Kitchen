import test from 'node:test'
import assert from 'node:assert/strict'
import { formatPrice, orderMessage, sanitizeText, waLink } from '../src/order.js'
import { clampQty, getCartSummary, parseCartKey, parseRoute, sanitizeCart } from '../src/cart.js'

const MOCK_PRODUCTS = [
  { id: 'khajoor', name: 'Date & Dry Fruit Laddo (Khajoor)', cat: 3, sizes: [['6 pcs', 600], ['12 pcs', 1200]], image: null, photo: null },
  { id: 'dulari', name: 'Doodh Dulari', cat: 4, sizes: [['On order', null]], image: null, photo: null },
]

test('formatPrice formats PKR numbers and null prices', () => {
  assert.equal(formatPrice(null), 'Price on WhatsApp')
  assert.equal(formatPrice(undefined), 'Price on WhatsApp')
  assert.equal(formatPrice(NaN), 'Price on WhatsApp')
  assert.equal(formatPrice(600), 'Rs. 600')
  assert.equal(formatPrice(1800), 'Rs. 1,800')
})

test('sanitizeText strips control characters and clamps length', () => {
  assert.equal(sanitizeText('  Ayesha\u0000\n  Khan  '), 'Ayesha Khan')
  assert.equal(sanitizeText('a'.repeat(50), 10).length, 10)
  assert.equal(sanitizeText(null), '')
})

test('orderMessage handles priced, open, mixed, empty, and customer details', () => {
  assert.match(orderMessage([]), /ask about your menu/i)

  const priced = orderMessage([{ name: 'Chicken Spring Rolls (6 pcs)', qty: 2, price: 360 }])
  assert.match(priced, /2 Packs/)
  assert.match(priced, /Total: Rs\. 720/)

  const openOnly = orderMessage([{ name: 'Doodh Dulari (On order)', qty: 1, price: null }])
  assert.match(openOnly, /1 Pack/)
  assert.match(openOnly, /price to be confirmed/)
  assert.match(openOnly, /Total: to be confirmed/)

  const mixed = orderMessage(
    [
      { name: 'Khajoor Laddo (6 pcs)', qty: 2, price: 600 },
      { name: 'Kheer (On order)', qty: 1, price: null },
    ],
    { name: 'Ali\nTest', address: 'Nazar Mohallah', date: '2026-12-26', notes: 'Less sugar' }
  )
  assert.match(mixed, /Subtotal: Rs\. 1,200 \(plus items to be confirmed\)/)
  assert.match(mixed, /Name: Ali Test/)
  assert.match(mixed, /Area \/ Address: Nazar Mohallah/)
  assert.match(mixed, /Preferred Date: 2026-12-26/)
  assert.match(mixed, /Notes: Less sugar/)
})

test('waLink strips non-digits and URL-encodes message', () => {
  assert.equal(waLink('', 'hi'), '#')
  const url = waLink('+92 335-0211825', 'Hello Royal Kitchen!\nLine 2')
  assert.equal(url, 'https://wa.me/923350211825?text=Hello%20Royal%20Kitchen!%0ALine%202')
})

test('clampQty enforces integer bounds 0..99', () => {
  assert.equal(clampQty(-5), 0)
  assert.equal(clampQty(0), 0)
  assert.equal(clampQty(3.9), 3)
  assert.equal(clampQty(500), 99)
  assert.equal(clampQty(Infinity), 0)
  assert.equal(clampQty('abc'), 0)
})

test('parseCartKey blocks prototype pollution and invalid indexes', () => {
  assert.equal(parseCartKey('khajoor|constructor', MOCK_PRODUCTS), null)
  assert.equal(parseCartKey('khajoor|__proto__', MOCK_PRODUCTS), null)
  assert.equal(parseCartKey('khajoor|map', MOCK_PRODUCTS), null)
  assert.equal(parseCartKey('khajoor|99', MOCK_PRODUCTS), null)
  assert.equal(parseCartKey('khajoor|-1', MOCK_PRODUCTS), null)
  assert.equal(parseCartKey('unknown|0', MOCK_PRODUCTS), null)
  const valid = parseCartKey('khajoor|1', MOCK_PRODUCTS)
  assert.ok(valid)
  assert.equal(valid.size, '12 pcs')
  assert.equal(valid.price, 1200)
})

test('sanitizeCart drops corrupted entries and preserves valid ones', () => {
  const dirty = {
    'khajoor|0': 2,
    'khajoor|1': 1.5,
    'khajoor|constructor': 1,
    'dulari|0': 150,
    'fake|0': 1,
    'khajoor|0\n': 1,
  }
  assert.deepEqual(sanitizeCart(dirty, MOCK_PRODUCTS), {
    'khajoor|0': 2,
    'dulari|0': 99,
  })
  assert.deepEqual(sanitizeCart(null, MOCK_PRODUCTS), {})
  assert.deepEqual(sanitizeCart([], MOCK_PRODUCTS), {})
})

test('getCartSummary computes totals accurately', () => {
  const summary = getCartSummary({ 'khajoor|0': 2, 'dulari|0': 1 }, MOCK_PRODUCTS)
  assert.equal(summary.count, 3)
  assert.equal(summary.total, 1200)
  assert.equal(summary.hasOpenPrices, true)
  assert.equal(summary.items.length, 2)
})

test('parseRoute handles empty, trailing slashes, valid/invalid categories, and unknown routes', () => {
  assert.deepEqual(parseRoute('', 6), { page: 'home', id: undefined })
  assert.deepEqual(parseRoute('#', 6), { page: 'home', id: undefined })
  assert.deepEqual(parseRoute('#/', 6), { page: 'home', id: undefined })
  assert.deepEqual(parseRoute('#/shop', 6), { page: 'shop', id: undefined })
  assert.deepEqual(parseRoute('#/shop/', 6), { page: 'shop', id: undefined })
  assert.deepEqual(parseRoute('#/shop/?ref=wa', 6), { page: 'shop', id: undefined })
  assert.deepEqual(parseRoute('#/shop/3', 6), { page: 'shop', id: 3 })
  assert.deepEqual(parseRoute('#/shop/99', 6), { page: 'notfound', id: undefined })
  assert.deepEqual(parseRoute('#/shop/abc', 6), { page: 'notfound', id: undefined })
  assert.deepEqual(parseRoute('#/product/khajoor', 6), { page: 'product', id: 'khajoor' })
  assert.deepEqual(parseRoute('#/contact', 6), { page: 'contact', id: undefined })
  assert.deepEqual(parseRoute('#/about', 6), { page: 'notfound', id: undefined })
})
