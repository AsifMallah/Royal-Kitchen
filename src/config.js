// EDIT PRICES, PRODUCTS AND BUSINESS DETAILS HERE
const files = import.meta.glob('./img/*.webp', { eager: true, import: 'default' })

export const SHOP = {
  name: 'Royal Kitchen',
  whatsapp: '923350211825',
  displayPhone: '0335 0211825',
  phone: '0335 0211825 (WhatsApp text only, no calls)',
  address: 'Nazar Mohallah, Railway Phatak, Larkana',
  delivery: 'Ask about delivery on WhatsApp',
  hours: 'Please order 1 day in advance',
}

export const CATEGORIES = [
  ['Rolls & Snacks', '🥟'],
  ['Kababs & Koftay', '🍢'],
  ['Parathas', '🫓'],
  ['Traditional Sweets', '🟠'],
  ['Desserts', '🍨'],
  ['Chutney', '🥣'],
]

// All product photographs are now owned Royal Kitchen studio assets (no third-party credits needed)
export const CREDITS = []

// sizes: [label, price in Rs or null]
const p = (id, name, cat, sizes, desc = '', best = false, tags = '') => ({
  id,
  name,
  cat,
  sizes,
  desc,
  best,
  tags,
  image: files[`./img/${id}.webp`] || null,
  imagePos: 'center center',
  photo: null,
})

const pcs = (a, b) => [['6 pcs', a], ['12 pcs', b]]

const order = (id, name, tags = '') =>
  p(
    id,
    name,
    4,
    [['On order', null]],
    'Made only on order. Price and quantity are confirmed on WhatsApp.',
    false,
    tags
  )

export const PRODUCTS = [
  p('khajoor', 'Date & Dry Fruit Laddo (Khajoor)', 3, [...pcs(600, 1200), ['18 pcs', 1800]], 'Laddo made with dates and dry fruit.', true, 'ladoo laddu sweet dates dryfruit'),
  p('spring', 'Chicken Spring Rolls', 0, pcs(360, 700), 'Frozen chicken spring rolls.', true, 'frozen snack appetizer rolls'),
  p('lachha', 'Frozen Lachha Paratha', 2, pcs(240, 480), 'Layered frozen paratha.', true, 'flatbread layered breakfast frozen'),
  p('shami', 'Beef Shami Kabab', 1, pcs(450, 850), 'Frozen beef shami kabab.', true, 'kebab frozen patty beef'),
  p('koftay', 'Chicken Koftay', 1, pcs(400, 750), 'Frozen chicken koftay.', false, 'kofta meatballs frozen chicken'),
  p('balls', 'Chicken Cheese Balls', 0, pcs(400, 750), 'Frozen chicken cheese balls.', false, 'frozen snack crispy cheese'),
  p('aloo', 'Frozen Aloo Paratha', 2, pcs(450, 850), 'Simple and tasty potato-filled paratha.', false, 'potato flatbread frozen breakfast'),
  p('coconut', 'Coconut Laddos', 3, pcs(450, 850), 'Made with homemade condensed milk.', false, 'ladoo laddu khopra sweet'),
  p('panjeeri', 'Desi Ghee Panjeeri', 3, [['250g', 1350], ['500g', 2500]], 'Panjeeri made with desi ghee.', false, 'dryfruit winter sweet energy'),
  p('imli', 'Royal Special Imli Chutney', 5, [['250g', 250], ['500g', 450]], 'Our special tamarind chutney.', false, 'tamarind sauce dip'),
  order('dulari', 'Doodh Dulari', 'milk dessert sweet party'),
  order('shireen', 'Lab-e-Shireen', 'vermicelli jelly dessert sweet'),
  order('kheer', 'Kheer', 'rice pudding milk dessert'),
  order('special', 'Kheer (Special)', 'dryfruit rice pudding milk dessert'),
  order('sheer', 'Sheer Khurma', 'eid vermicelli dates milk dessert'),
  order('gajar', 'Gajar Ka Halwa', 'carrot halwa winter dessert'),
  order('custard', 'Custard', 'fruit sweet dessert'),
  order('trifle', 'Trifle', 'layered jelly cake dessert'),
]
