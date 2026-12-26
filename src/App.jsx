import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES, CREDITS, PRODUCTS, SHOP } from './config'
import { clampQty, getCartSummary, loadCart, MAX_QTY, parseRoute, saveCart } from './cart'
import { formatPrice, orderMessage, waLink } from './order'

const SITE_DESCRIPTION =
  'Royal Kitchen in Larkana offers homemade frozen snacks, kebabs, parathas, traditional sweets, and made-to-order desserts. Order 1 day in advance on WhatsApp.'

function CrownIcon({ className = '' }) {
  return (
    <svg
      className={`crown ${className}`.trim()}
      viewBox="0 0 32 32"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M5 23L3 10l7.5 5.5L16 7l5.5 8.5L29 10l-2 13H5z"
        fill="currentColor"
      />
      <rect x="5" y="25" width="22" height="3.2" rx="1.6" fill="currentColor" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
      <path d="M2.5 3.5h3l2.2 11a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1l1.7-7.1H6.3" />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.87 9.87 0 0 0-8.44 15L2 22l5.14-1.56A9.9 9.9 0 1 0 12.04 2Zm0 18.08a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.05.92.95-2.96-.2-.3a8.18 8.18 0 1 1 6.88 3.66Zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8s-.39-.13-.55.12-.64.8-.78.96-.29.19-.54.07a6.77 6.77 0 0 1-2-1.23 7.5 7.5 0 0 1-1.38-1.72c-.14-.25 0-.38.11-.5s.25-.29.37-.43a1.6 1.6 0 0 0 .25-.41.45.45 0 0 0 0-.43c-.06-.12-.55-1.33-.76-1.82s-.4-.41-.55-.42h-.47a.9.9 0 0 0-.66.31 2.78 2.78 0 0 0-.86 2.06 4.82 4.82 0 0 0 1 2.57 11 11 0 0 0 4.24 3.74 14.3 14.3 0 0 0 1.41.52 3.4 3.4 0 0 0 1.56.1 2.55 2.55 0 0 0 1.67-1.18 2.08 2.08 0 0 0 .14-1.18c-.06-.1-.23-.17-.47-.29Z" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

function MenuIcon({ open }) {
  return open ? (
    <CloseIcon />
  ) : (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16M9 7V4.5h6V7m-8 0 1 13h8l1-13" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </svg>
  )
}

function ArrowUpIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m18 15-6-6-6 6" />
    </svg>
  )
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch() {
    // Error handled by fallback UI without leaking internals
  }
  render() {
    if (this.state.hasError) {
      return (
        <main className="error-page">
          <h1>Something went wrong</h1>
          <p>Please reload the page or send your order directly on WhatsApp.</p>
          <div className="actions-row">
            <button type="button" className="btn" onClick={() => location.reload()}>
              Reload page
            </button>
            <a
              className="btn wa"
              href={waLink(SHOP.whatsapp, 'Hello Royal Kitchen!')}
              target="_blank"
              rel="noopener noreferrer"
            >
              Message on WhatsApp
            </a>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true
    if (typeof IntersectionObserver === 'undefined') return true
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  })

  useEffect(() => {
    if (visible) return
    const node = ref.current
    if (!node) return

    const vh = window.innerHeight || document.documentElement.clientHeight || 0
    if (node.getBoundingClientRect().top < vh + 40) {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting ||
          entry.intersectionRatio > 0 ||
          entry.boundingClientRect.top < (window.innerHeight || document.documentElement.clientHeight || 0)
        ) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0, rootMargin: '0px 0px 40px 0px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [visible])

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'is-in' : ''} ${className}`.trim()}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}

function Pic({ p, big = false, eager = false, decorative = false }) {
  const candidates = useMemo(
    () => [p.photo, p.image].filter((src, idx, arr) => Boolean(src) && arr.indexOf(src) === idx),
    [p.photo, p.image]
  )
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const imgRef = useRef(null)

  useEffect(() => {
    setAttempt(0)
    setLoaded(false)
  }, [p.id])

  const src = candidates[attempt] || null
  const isFallback = src && src === p.image && src !== p.photo

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true)
    }
  }, [src])

  const handleError = () => {
    setLoaded(false)
    setAttempt((prev) => prev + 1)
  }

  return (
    <div className={`pic c${p.cat % 4} ${big ? 'big' : ''} ${src && !loaded ? 'loading' : ''}`}>
      {src ? (
        <img
          ref={imgRef}
          src={src}
          width={760}
          height={760}
          alt={decorative ? '' : p.name}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
          className={loaded ? 'loaded' : ''}
          style={isFallback ? { objectPosition: p.imagePos || 'center center' } : undefined}
          onLoad={() => setLoaded(true)}
          onError={handleError}
        />
      ) : (
        <span className="plate" role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : p.name} aria-hidden={decorative || undefined}>
          {CATEGORIES[p.cat]?.[1] || '🍽️'}
        </span>
      )}
    </div>
  )
}

function Qty({ n, set, name, compact = false }) {
  return (
    <span className={`qty ${compact ? 'qty-sm' : ''}`}>
      <button type="button" aria-label={`Decrease quantity of ${name}`} onClick={() => set(n - 1)}>
        −
      </button>
      <b aria-live="polite">{n}</b>
      <button
        type="button"
        aria-label={`Increase quantity of ${name}`}
        disabled={n >= MAX_QTY}
        onClick={() => set(n + 1)}
      >
        +
      </button>
    </span>
  )
}

function Buy({ p, cart, set, showQuickWa = false }) {
  const [i, setI] = useState(0)
  const safeIdx = p.sizes[i] ? i : 0
  const [sizeLabel, sizePrice] = p.sizes[safeIdx]
  const key = `${p.id}|${safeIdx}`
  const n = cart[key] || 0

  return (
    <div className="buy">
      <div className="sizes" role="group" aria-label={`Pack sizes for ${p.name}`}>
        {p.sizes.map(([label], j) => {
          const qtyForSize = cart[`${p.id}|${j}`] || 0
          return (
            <button
              key={label}
              type="button"
              aria-pressed={safeIdx === j}
              onClick={() => setI(j)}
            >
              {label}
              {qtyForSize > 0 && <span className="size-dot" aria-label={`${qtyForSize} in cart`}> ({qtyForSize})</span>}
            </button>
          )
        })}
      </div>
      <strong className="price">{formatPrice(sizePrice)}</strong>
      <div className="buy-actions">
        {n ? (
          <Qty n={n} name={`${p.name} (${sizeLabel})`} set={(v) => set(key, v, `${p.name} (${sizeLabel})`)} />
        ) : (
          <button
            type="button"
            className="btn btn-add"
            onClick={() => set(key, 1, `${p.name} (${sizeLabel})`)}
          >
            Add to cart
          </button>
        )}
        {showQuickWa && (
          <a
            className="btn wa"
            href={waLink(
              SHOP.whatsapp,
              orderMessage([{ name: `${p.name} (${sizeLabel})`, price: sizePrice, qty: n || 1 }])
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon />
            Order on WhatsApp
          </a>
        )}
      </div>
    </div>
  )
}

const Card = React.memo(function Card({ p, cart, set, index = 0 }) {
  const totalInCart = p.sizes.reduce((sum, _, j) => sum + (cart[`${p.id}|${j}`] || 0), 0)
  const delay = Math.min(index, 7) * 55

  return (
    <Reveal className="card-reveal" delay={delay}>
      <article className="card">
        <a className="card-link" href={`#/product/${encodeURIComponent(p.id)}`}>
          <div className="card-media">
            <Pic p={p} />
            {p.best && <span className="badge badge-best">Bestseller</span>}
            {totalInCart > 0 && <span className="badge badge-cart" aria-label={`${totalInCart} in cart`}>{totalInCart} in cart</span>}
          </div>
          <h3>{p.name}</h3>
        </a>
        <Buy p={p} cart={cart} set={set} />
      </article>
    </Reveal>
  )
})

function Grid({ list, cart, set }) {
  return (
    <div className="grid">
      {list.map((p, index) => (
        <Card key={p.id} p={p} cart={cart} set={set} index={index} />
      ))}
    </div>
  )
}

const CRAVING_ITEMS = [
  {
    name: 'Rolls & Snacks',
    href: '#/shop/0',
    imgId: 'spring',
    tagline: 'Delicious fillings • Crispy bites • Frozen chicken favourites.',
  },
  {
    name: 'Kababs & Koftay',
    href: '#/shop/1',
    imgId: 'shami',
    tagline: 'Chicken & beef • Homemade recipes • Frozen for convenience.',
  },
  {
    name: 'Parathas',
    href: '#/shop/2',
    imgId: 'lachha',
    tagline: 'Golden, flaky layers • Potato & layered options • Made with care.',
  },
  {
    name: 'Traditional',
    href: '#/shop/3',
    imgId: 'panjeeri',
    tagline: 'Classic homemade favourites • Traditional recipes • Authentic taste.',
  },
  {
    name: 'Sweets',
    href: '#/shop/3',
    imgId: 'khajoor',
    tagline: 'Dates & dry fruit • Condensed milk • Desi ghee favourites.',
  },
  {
    name: 'Desserts',
    href: '#/shop/4',
    imgId: 'dulari',
    tagline: 'Creamy textures • Classic sweet treats • Made on order.',
  },
  {
    name: 'Chutney',
    href: '#/shop/5',
    imgId: 'imli',
    tagline: 'Our special tamarind chutney • A flavourful finishing touch.',
  },
]

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  )
}

const CAROUSEL_AUTOPLAY_MS = 6500
const CAROUSEL_RESUME_MS = 5000
const CAROUSEL_LOCK_MS = 640

function ChevronIcon({ dir = 'right' }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  )
}

function getCircularOffset(index, active, total) {
  let diff = index - active
  const half = Math.floor(total / 2)
  if (diff > half) diff -= total
  if (diff < -half) diff += total
  return diff
}

function Cats() {
  const total = CRAVING_ITEMS.length
  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [interacted, setInteracted] = useState(false)
  const [pageHidden, setPageHidden] = useState(
    () => (typeof document !== 'undefined' ? document.hidden : false)
  )
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  const lockRef = useRef(false)
  const lockTimerRef = useRef(null)
  const resumeTimerRef = useRef(null)
  const touchStartRef = useRef(null)

  const cards = useMemo(
    () =>
      CRAVING_ITEMS.map((item) => ({
        ...item,
        product: PRODUCTS.find((p) => p.id === item.imgId),
        parts: item.tagline.replace(/\.$/, '').split(' • '),
      })),
    []
  )

  // Listen to OS reduced-motion preference changes live
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e) => setReducedMotion(e.matches)
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    }
    mq.addListener(onChange)
    return () => mq.removeListener(onChange)
  }, [])

  // Pause autoplay when browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return
    const onVisibility = () => setPageHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current)
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current)
    }
  }, [])

  const scheduleResume = useCallback(() => {
    setInteracted(true)
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current)
    resumeTimerRef.current = setTimeout(() => {
      setInteracted(false)
    }, CAROUSEL_RESUME_MS)
  }, [])

  const goTo = useCallback(
    (nextIndex, isManual = true) => {
      if (lockRef.current && isManual) return
      const normalized = ((nextIndex % total) + total) % total
      if (!reducedMotion) {
        lockRef.current = true
        if (lockTimerRef.current) clearTimeout(lockTimerRef.current)
        lockTimerRef.current = setTimeout(() => {
          lockRef.current = false
        }, CAROUSEL_LOCK_MS)
      }
      setActive(normalized)
      if (isManual) scheduleResume()
    },
    [total, reducedMotion, scheduleResume]
  )

  const step = useCallback(
    (delta, isManual = true) => {
      if (lockRef.current && isManual) return
      if (!reducedMotion) {
        lockRef.current = true
        if (lockTimerRef.current) clearTimeout(lockTimerRef.current)
        lockTimerRef.current = setTimeout(() => {
          lockRef.current = false
        }, CAROUSEL_LOCK_MS)
      }
      setActive((curr) => (curr + delta + total) % total)
      if (isManual) scheduleResume()
    },
    [total, reducedMotion, scheduleResume]
  )

  // Calm automatic circular shuffle every 6.5 seconds
  const paused = hovered || focused || interacted || pageHidden || reducedMotion
  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      step(1, false)
    }, CAROUSEL_AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [paused, step])

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      step(-1, true)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      step(1, true)
    }
  }

  const handleFocusCapture = () => {
    setFocused(true)
  }

  const handleBlurCapture = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setFocused(false)
      scheduleResume()
    }
  }

  const handleTouchStart = (e) => {
    const t = e.touches?.[0]
    if (!t) return
    touchStartRef.current = { x: t.clientX, y: t.clientY }
    scheduleResume()
  }

  const handleTouchEnd = (e) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    const t = e.changedTouches?.[0]
    if (!start || !t) return
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      step(dx < 0 ? 1 : -1, true)
    }
  }

  return (
    <div
      className="craving-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Product categories"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      onKeyDown={handleKeyDown}
    >
      <div className="craving-stage-wrap">
        <button
          type="button"
          className="carousel-arrow carousel-prev"
          aria-label="Previous category"
          onClick={() => step(-1, true)}
        >
          <ChevronIcon dir="left" />
        </button>

        <div
          className="craving-stage"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {cards.map((item, idx) => {
            const offset = getCircularOffset(idx, active, total)
            const isActive = offset === 0
            const isBack = Math.abs(offset) === 3
            return (
              <a
                key={item.name}
                href={item.href}
                className={`cat-card ${isActive ? 'is-active' : ''} ${isBack ? 'is-back' : ''}`.trim()}
                data-pos={offset}
                aria-label={`Explore ${item.name}`}
                aria-hidden={isBack ? 'true' : undefined}
                tabIndex={isBack ? -1 : 0}
                onFocus={() => {
                  if (!isActive) goTo(idx, true)
                }}
              >
                <div className="cat-media">
                  {item.product?.image && (
                    <img
                      src={item.product.image}
                      width={760}
                      height={760}
                      alt={item.product.name}
                      loading={Math.abs(offset) <= 1 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                  )}
                  <span className="cat-media-tint" aria-hidden="true" />
                </div>
                <div className="cat-body">
                  <h3 className="cat-name">{item.name}</h3>
                  <span className="cat-rule" aria-hidden="true" />
                  <p className="cat-line">
                    {item.parts.map((seg, j) => (
                      <React.Fragment key={seg}>
                        {j > 0 && <span className="cat-sep" aria-hidden="true">•</span>}
                        <span>{seg}</span>
                      </React.Fragment>
                    ))}
                  </p>
                  <span className="cat-explore" aria-hidden="true">
                    <span>Explore</span>
                    <ArrowRightIcon />
                  </span>
                </div>
              </a>
            )
          })}
        </div>

        <button
          type="button"
          className="carousel-arrow carousel-next"
          aria-label="Next category"
          onClick={() => step(1, true)}
        >
          <ChevronIcon dir="right" />
        </button>
      </div>

      <div className="carousel-controls-bottom">
        <button
          type="button"
          className="carousel-arrow carousel-arrow-inline"
          aria-label="Previous category"
          onClick={() => step(-1, true)}
        >
          <ChevronIcon dir="left" />
        </button>

        <div className="carousel-dots" role="tablist" aria-label="Choose a category">
          {cards.map((item, idx) => {
            const isCurrent = idx === active
            return (
              <button
                key={item.name}
                type="button"
                role="tab"
                className={`carousel-dot ${isCurrent ? 'is-current' : ''}`.trim()}
                aria-selected={isCurrent}
                aria-label={`Show ${item.name} (${idx + 1} of ${total})`}
                onClick={() => goTo(idx, true)}
              />
            )
          })}
        </div>

        <button
          type="button"
          className="carousel-arrow carousel-arrow-inline"
          aria-label="Next category"
          onClick={() => step(1, true)}
        >
          <ChevronIcon dir="right" />
        </button>
      </div>
    </div>
  )
}

function Home({ cart, set }) {
  const bestsellers = useMemo(() => PRODUCTS.filter((p) => p.best), [])
  const freezer = useMemo(() => PRODUCTS.filter((p) => p.cat < 3), [])
  const sweets = useMemo(() => PRODUCTS.filter((p) => p.cat === 3 || p.cat === 4), [])

  return (
    <div className="page-enter">
      <section className="hero">
        <div className="hero-ambient" aria-hidden="true">
          <span className="orb orb-1" />
          <span className="orb orb-2" />
          <span className="orb orb-3" />
          <span className="orb orb-4" />
          <span className="orb orb-5" />
          <span className="hero-grain" />
        </div>

        <div className="hero-copy">
          <span className="eyebrow hero-stagger s1">
            <span className="eyebrow-dot" aria-hidden="true" />
            Larkana&apos;s Homemade Kitchen
          </span>
          <h1 className="hero-stagger s2">
            Freshly cooked, <em>homemade taste</em>, made with love
          </h1>
          <p className="hero-stagger s3">
            Premium homemade food and frozen specialities. Order one day in advance on WhatsApp.
          </p>
          <div className="hero-actions hero-stagger s4">
            <a className="btn gold btn-lg" href="#/shop">
              Shop the menu
            </a>
            <a
              className="btn ghost-light btn-lg"
              href={waLink(SHOP.whatsapp, 'Hello Royal Kitchen! I would like to see today’s availability.')}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              WhatsApp us
            </a>
          </div>
          <ul className="trust-strip hero-stagger s5" aria-label="Royal Kitchen highlights">
            <li>100% Homemade</li>
            <li>{PRODUCTS.length} Signature Dishes</li>
            <li>Order 1 Day Ahead</li>
          </ul>
        </div>

        <div className="thali" aria-label="Featured homemade dishes">
          {[
            [PRODUCTS[0], 'Khajoor Laddo', 'float-a'],
            [PRODUCTS[1], 'Spring Rolls', 'float-b'],
            [PRODUCTS[2], 'Lachha Paratha', 'float-c'],
          ].map(([item, label, floatCls]) => (
            <a
              key={item.id}
              className={`thali-tile ${floatCls}`}
              href={`#/product/${encodeURIComponent(item.id)}`}
              aria-label={`View ${item.name}`}
            >
              <Pic p={item} eager decorative />
              <span className="thali-label" aria-hidden="true">{label}</span>
            </a>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="section">
          <div className="section-head">
            <h2>What are you craving?</h2>
            <a className="text-link" href="#/shop">View all ({PRODUCTS.length})</a>
          </div>
          <Cats />
        </section>
      </Reveal>

      <section className="section band">
        <div className="section-head">
          <h2>Bestsellers</h2>
          <a className="text-link" href="#/shop">Browse full menu</a>
        </div>
        <Grid list={bestsellers} cart={cart} set={set} />
      </section>

      <section className="section">
        <div className="section-head">
          <h2>From the freezer</h2>
          <a className="text-link" href="#/shop/0">Rolls &amp; snacks</a>
        </div>
        <Grid list={freezer} cart={cart} set={set} />
      </section>

      <section className="section band-soft">
        <div className="section-head">
          <h2>Sweets and desserts</h2>
          <a className="text-link" href="#/shop/3">See sweets</a>
        </div>
        <Grid list={sweets} cart={cart} set={set} />
      </section>

      <Reveal>
        <section className="section steps">
          <h2>Ordering takes three steps</h2>
          <ol className="steps-grid">
            <li>
              <span className="step-num" aria-hidden="true">1</span>
              <h3>Add packs to your cart</h3>
              <p>Pick your favourite snacks, parathas, sweets, or made-to-order desserts and choose your pack size.</p>
            </li>
            <li>
              <span className="step-num" aria-hidden="true">2</span>
              <h3>Send the order on WhatsApp</h3>
              <p>Open your cart, optionally add delivery details, and tap Checkout to send a pre-filled WhatsApp message.</p>
            </li>
            <li>
              <span className="step-num" aria-hidden="true">3</span>
              <h3>We confirm price and delivery</h3>
              <p>We reply on WhatsApp text to confirm final availability, dessert pricing, and delivery timing.</p>
            </li>
          </ol>
        </section>
      </Reveal>

      <Reveal>
        <section className="section cta-wrap">
          <div className="cta-box">
            <div>
              <h2>Planning a dawat or restocking the freezer?</h2>
              <p>{SHOP.hours}. Text us on WhatsApp for custom dessert quantities and delivery details.</p>
            </div>
            <a
              className="btn wa"
              href={waLink(SHOP.whatsapp, 'Hello Royal Kitchen! I would like to place an advance order.')}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Order on WhatsApp
            </a>
          </div>
        </section>
      </Reveal>
    </div>
  )
}

function getMinPrice(product) {
  const prices = product.sizes.map(([, price]) => price).filter((v) => v != null && Number.isFinite(v))
  return prices.length ? Math.min(...prices) : null
}

function Shop({ id, cart, set }) {
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('featured')

  const list = useMemo(() => {
    const query = q.trim().toLowerCase()
    const filtered = PRODUCTS.filter((p) => {
      if (id !== undefined && p.cat !== id) return false
      if (!query) return true
      const catName = CATEGORIES[p.cat]?.[0] || ''
      const haystack = `${p.name} ${p.desc} ${p.tags} ${catName}`.toLowerCase()
      return haystack.includes(query)
    })

    if (sort === 'name') {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    }
    if (sort === 'price-asc') {
      return [...filtered].sort((a, b) => {
        const pa = getMinPrice(a)
        const pb = getMinPrice(b)
        if (pa == null && pb == null) return 0
        if (pa == null) return 1
        if (pb == null) return -1
        return pa - pb
      })
    }
    if (sort === 'price-desc') {
      return [...filtered].sort((a, b) => {
        const pa = getMinPrice(a)
        const pb = getMinPrice(b)
        if (pa == null && pb == null) return 0
        if (pa == null) return 1
        if (pb == null) return -1
        return pb - pa
      })
    }
    return filtered
  }, [id, q, sort])

  const heading = id !== undefined ? CATEGORIES[id]?.[0] : 'Our menu'

  return (
    <section className="section page-enter">
      <div className="shop-header">
        <div>
          <h1>{heading}</h1>
          <p className="muted" aria-live="polite">
            Showing {list.length} {list.length === 1 ? 'item' : 'items'}
            {q.trim() ? ` for “${q.trim()}”` : ''}
          </p>
        </div>
        <div className="shop-controls">
          <div className="search-box">
            <SearchIcon />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search snacks, sweets, parathas..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => setQ('')}
              >
                <CloseIcon />
              </button>
            )}
          </div>
          <label className="sort-label">
            <span className="sr-only">Sort products</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Name: A–Z</option>
            </select>
          </label>
        </div>
      </div>

      <nav className="chips" aria-label="Filter by category">
        <a
          className={id === undefined ? 'on' : ''}
          aria-current={id === undefined ? 'true' : undefined}
          href="#/shop"
        >
          All
        </a>
        {CATEGORIES.map(([name, emoji], i) => (
          <a
            key={name}
            className={id === i ? 'on' : ''}
            aria-current={id === i ? 'true' : undefined}
            href={`#/shop/${i}`}
          >
            <span aria-hidden="true">{emoji}</span> {name}
          </a>
        ))}
      </nav>

      {list.length ? (
        <Grid list={list} cart={cart} set={set} />
      ) : (
        <div className="empty-state">
          <p className="empty-emoji" aria-hidden="true">🍽️</p>
          <h2>No matching items found</h2>
          <p>Try a different keyword or browse the full Royal Kitchen menu.</p>
          <div className="actions-row">
            {q && (
              <button type="button" className="btn" onClick={() => setQ('')}>
                Clear search
              </button>
            )}
            <a className="btn gold" href="#/shop" onClick={() => setQ('')}>
              See full menu
            </a>
          </div>
        </div>
      )}
    </section>
  )
}

function Product({ id, cart, set }) {
  const p = useMemo(() => PRODUCTS.find((item) => item.id === id), [id])
  const related = useMemo(() => {
    if (!p) return []
    const sameCat = PRODUCTS.filter((o) => o.id !== p.id && o.cat === p.cat)
    const others = PRODUCTS.filter((o) => o.id !== p.id && o.cat !== p.cat && o.best)
    return [...sameCat, ...others].slice(0, 4)
  }, [p])

  if (!p) {
    return (
      <section className="section empty-state page-enter">
        <h1>Product not found</h1>
        <p>This item may have moved or the link may be incomplete.</p>
        <a className="btn gold" href="#/shop">Back to menu</a>
      </section>
    )
  }

  return (
    <div className="page-enter">
      <section className="section">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <span aria-hidden="true">/</span>
          <a href="#/shop">Menu</a>
          <span aria-hidden="true">/</span>
          <a href={`#/shop/${p.cat}`}>{CATEGORIES[p.cat][0]}</a>
        </nav>

        <div className="detail">
          <Pic p={p} big eager />
          <div className="detail-info">
            <a className="cat-pill" href={`#/shop/${p.cat}`}>
              <span aria-hidden="true">{CATEGORIES[p.cat][1]}</span> {CATEGORIES[p.cat][0]}
            </a>
            <h1>{p.name}</h1>
            <p className="detail-desc">{p.desc}</p>
            <p className="notice-pill">
              {p.sizes[0]?.[1] == null
                ? 'Made only on order — price & quantity confirmed on WhatsApp.'
                : `${SHOP.hours}. Freshly prepared homemade quality.`}
            </p>
            <Buy key={p.id} p={p} cart={cart} set={set} showQuickWa />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section band-soft">
          <h2>You may also like</h2>
          <Grid list={related} cart={cart} set={set} />
        </section>
      )}
    </div>
  )
}

function Contact({ notify }) {
  const [copied, setCopied] = useState('')

  const copyValue = async (label, value) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value)
      } else {
        const temp = document.createElement('textarea')
        temp.value = value
        temp.setAttribute('readonly', '')
        temp.style.position = 'fixed'
        temp.style.opacity = '0'
        document.body.appendChild(temp)
        temp.select()
        document.execCommand('copy')
        document.body.removeChild(temp)
      }
      setCopied(label)
      notify(`${label} copied`)
      setTimeout(() => setCopied((curr) => (curr === label ? '' : curr)), 2200)
    } catch {
      notify(`Could not copy ${label.toLowerCase()}`)
    }
  }

  return (
    <section id="contact" className="section page-enter">
      <div className="contact-layout">
        <div>
          <span className="eyebrow dark">Get in touch</span>
          <h1>Contact and delivery</h1>
          <p className="muted">
            We take orders via WhatsApp text only so every custom request, pack quantity, and delivery detail is confirmed clearly.
          </p>
          <div className="actions-row">
            <a
              className="btn wa"
              href={waLink(SHOP.whatsapp, 'Hello Royal Kitchen!')}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Message us on WhatsApp
            </a>
            <a className="btn gold" href="#/shop">
              Browse menu
            </a>
          </div>
        </div>

        <dl className="contact-card">
          <div>
            <dt>WhatsApp Number</dt>
            <dd className="copy-row">
              <span>{SHOP.phone}</span>
              <button
                type="button"
                className="btn-inline"
                onClick={() => copyValue('Phone number', SHOP.displayPhone)}
              >
                <CopyIcon />
                {copied === 'Phone number' ? 'Copied' : 'Copy'}
              </button>
            </dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd className="copy-row">
              <span>{SHOP.address}</span>
              <button
                type="button"
                className="btn-inline"
                onClick={() => copyValue('Address', SHOP.address)}
              >
                <CopyIcon />
                {copied === 'Address' ? 'Copied' : 'Copy'}
              </button>
            </dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>{SHOP.delivery}</dd>
          </div>
          <div>
            <dt>Order notice</dt>
            <dd>{SHOP.hours}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

function NotFound() {
  return (
    <section className="section empty-state page-enter">
      <p className="empty-emoji" aria-hidden="true">👑</p>
      <h1>Page not found</h1>
      <p>The page you&apos;re looking for doesn&apos;t exist on Royal Kitchen.</p>
      <div className="actions-row">
        <a className="btn gold" href="#/">Back to home</a>
        <a className="btn" href="#/shop">Browse menu</a>
      </div>
    </section>
  )
}

function CartDrawer({ open, onClose, summary, setQty, onClear, details, setDetails, returnFocusRef }) {
  const drawerRef = useRef(null)
  const closeBtnRef = useRef(null)
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => {
    if (!open) {
      setConfirmClear(false)
      return
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input, textarea, select, summary, [tabindex]:not([tabindex="-1"])'
        )
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKey)
      returnFocusRef.current?.focus()
    }
  }, [open, onClose, returnFocusRef])

  if (!open) return null

  const { items, count, total, hasOpenPrices } = summary
  const waHref = waLink(SHOP.whatsapp, orderMessage(items, details))
  const totalLabel = hasOpenPrices
    ? total > 0
      ? `${formatPrice(total)} + items to confirm`
      : 'Total confirmed on WhatsApp'
    : `Total: ${formatPrice(total)}`

  return (
    <div className="shade" onClick={onClose}>
      <aside
        ref={drawerRef}
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <h2 id="cart-title">Your cart ({count})</h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="icon-btn"
            aria-label="Close cart"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        {!items.length ? (
          <div className="empty-state drawer-empty">
            <p className="empty-emoji" aria-hidden="true">🛍️</p>
            <h3>Your cart is empty</h3>
            <p>Add homemade frozen snacks, parathas, sweets, or desserts to start an order.</p>
            <a className="btn gold" href="#/shop" onClick={onClose}>
              Browse the menu
            </a>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              {items.map((item) => (
                <div className="line" key={item.id}>
                  <div className="line-info">
                    <b>{item.name}</b>
                    <small>
                      {formatPrice(item.price)}
                      {item.price != null && item.qty > 1
                        ? ` × ${item.qty} = ${formatPrice(item.price * item.qty)}`
                        : ''}
                    </small>
                    <button
                      type="button"
                      className="remove-link"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => setQty(item.id, 0, item.name)}
                    >
                      <TrashIcon /> Remove
                    </button>
                  </div>
                  <Qty n={item.qty} name={item.name} compact set={(v) => setQty(item.id, v, item.name)} />
                </div>
              ))}

              <details className="details-box">
                <summary>Add delivery details (optional)</summary>
                <div className="details-fields">
                  <label>
                    Your name
                    <input
                      type="text"
                      maxLength={80}
                      placeholder="e.g. Ayesha"
                      value={details.name}
                      onChange={(e) => setDetails((d) => ({ ...d, name: e.target.value }))}
                    />
                  </label>
                  <label>
                    Area / address
                    <input
                      type="text"
                      maxLength={180}
                      placeholder="e.g. Nazar Mohallah, Larkana"
                      value={details.address}
                      onChange={(e) => setDetails((d) => ({ ...d, address: e.target.value }))}
                    />
                  </label>
                  <label>
                    Preferred delivery date
                    <input
                      type="date"
                      value={details.date}
                      onChange={(e) => setDetails((d) => ({ ...d, date: e.target.value }))}
                    />
                  </label>
                  <label>
                    Special notes
                    <textarea
                      rows={2}
                      maxLength={240}
                      placeholder="Spice preference, dessert quantity, timing..."
                      value={details.notes}
                      onChange={(e) => setDetails((d) => ({ ...d, notes: e.target.value }))}
                    />
                  </label>
                </div>
              </details>
            </div>

            <div className="drawer-foot">
              <div className="total-row">
                <span>{hasOpenPrices ? 'Estimate' : 'Order total'}</span>
                <strong>{totalLabel}</strong>
              </div>
              <p className="drawer-note">{SHOP.hours}. Payment &amp; delivery confirmed on WhatsApp.</p>
              <a
                className="btn wa btn-block"
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
                Checkout on WhatsApp
              </a>
              <div className="clear-row">
                {confirmClear ? (
                  <div className="confirm-clear">
                    <span>Clear all items?</span>
                    <button
                      type="button"
                      className="btn-inline danger"
                      onClick={() => {
                        onClear()
                        setConfirmClear(false)
                      }}
                    >
                      Yes, clear
                    </button>
                    <button
                      type="button"
                      className="btn-inline"
                      onClick={() => setConfirmClear(false)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="remove-link"
                    onClick={() => setConfirmClear(true)}
                  >
                    Clear cart
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

export default function App() {
  const [hash, setHash] = useState(() => (typeof location === 'undefined' ? '' : location.hash))
  const [cart, setCart] = useState(() => loadCart(PRODUCTS))
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [bump, setBump] = useState(false)
  const [showTop, setShowTop] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [details, setDetails] = useState({ name: '', address: '', date: '', notes: '' })

  const cartBtnRef = useRef(null)
  const toastTimerRef = useRef(null)

  const route = useMemo(() => parseRoute(hash, CATEGORIES.length), [hash])
  const summary = useMemo(() => getCartSummary(cart, PRODUCTS), [cart])

  const notify = useCallback((message) => {
    setToast(message)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast(''), 2400)
  }, [])

  useEffect(() => {
    const onHash = () => {
      setHash(location.hash)
      setCartOpen(false)
      setMenuOpen(false)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => {
      window.removeEventListener('hashchange', onHash)
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  useEffect(() => {
    saveCart(cart)
  }, [cart])

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 420)
      setScrolled(window.scrollY > 18)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  useEffect(() => {
    let title = 'Royal Kitchen | Homemade Frozen Food & Traditional Sweets in Larkana'
    let description = SITE_DESCRIPTION

    if (route.page === 'shop') {
      const catName = route.id !== undefined ? CATEGORIES[route.id]?.[0] : 'Menu'
      title = `${catName} | Royal Kitchen`
      description = `Browse ${catName.toLowerCase()} at Royal Kitchen Larkana. Order fresh homemade food on WhatsApp.`
    } else if (route.page === 'product') {
      const product = PRODUCTS.find((p) => p.id === route.id)
      if (product) {
        title = `${product.name} | Royal Kitchen`
        description = `${product.name} — ${product.desc} Order on WhatsApp from Royal Kitchen Larkana.`
      } else {
        title = 'Product Not Found | Royal Kitchen'
      }
    } else if (route.page === 'contact') {
      title = 'Contact & Delivery | Royal Kitchen'
      description = `Contact Royal Kitchen in ${SHOP.address}. ${SHOP.hours}.`
    } else if (route.page === 'notfound') {
      title = 'Page Not Found | Royal Kitchen'
    }

    document.title = title
    const metaDesc = document.querySelector('meta[name="description"]')
    if (metaDesc) metaDesc.setAttribute('content', description)

    // Set canonical URL dynamically on deployed HTTP/HTTPS hosts (never localhost or file://)
    if (
      (location.protocol === 'https:' || location.protocol === 'http:') &&
      location.hostname !== 'localhost' &&
      location.hostname !== '127.0.0.1'
    ) {
      let canonical = document.querySelector('link[rel="canonical"]')
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.setAttribute('rel', 'canonical')
        document.head.appendChild(canonical)
      }
      canonical.setAttribute('href', `${location.origin}${location.pathname}`)
    }
  }, [route])

  const setQty = useCallback(
    (key, rawQty, label = 'Item') => {
      const nextQty = clampQty(rawQty)
      setCart((prev) => {
        const prevQty = prev[key] || 0
        const next = { ...prev }
        if (nextQty < 1) {
          delete next[key]
        } else {
          next[key] = nextQty
        }

        if (nextQty > prevQty) {
          setBump(true)
          setTimeout(() => setBump(false), 320)
          if (prevQty === 0) notify(`Added ${label} to cart`)
        } else if (nextQty === 0 && prevQty > 0) {
          notify(`Removed ${label}`)
        }
        return next
      })
    },
    [notify]
  )

  const clearCart = useCallback(() => {
    setCart({})
    notify('Cart cleared')
  }, [notify])

  const navItems = [
    ['Home', '#/', route.page === 'home'],
    ['Shop', '#/shop', route.page === 'shop' || route.page === 'product'],
    ['Contact', '#/contact', route.page === 'contact'],
  ]

  return (
    <ErrorBoundary>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <a className="logo" href="#/" onClick={() => setMenuOpen(false)}>
          <CrownIcon />
          <span>{SHOP.name}</span>
        </a>

        <nav id="primary-nav" className={`primary-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary navigation">
          {navItems.map(([label, href, active]) => (
            <a
              key={label}
              href={href}
              className={active ? 'active' : ''}
              aria-current={active ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            ref={cartBtnRef}
            type="button"
            className={`btn gold cart-btn ${bump ? 'bump' : ''}`}
            aria-label={`Open cart with ${summary.count} ${summary.count === 1 ? 'item' : 'items'}`}
            onClick={() => {
              setMenuOpen(false)
              setCartOpen(true)
            }}
          >
            <CartIcon />
            <span>Cart</span>
            <span className="cart-count" aria-hidden="true">{summary.count}</span>
          </button>

          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        {route.page === 'shop' ? (
          <Shop key={String(route.id ?? 'all')} id={route.id} cart={cart} set={setQty} />
        ) : route.page === 'product' ? (
          <Product id={route.id} cart={cart} set={setQty} />
        ) : route.page === 'contact' ? (
          <Contact notify={notify} />
        ) : route.page === 'notfound' ? (
          <NotFound />
        ) : (
          <Home cart={cart} set={setQty} />
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-grid">
          <div>
            <b className="footer-brand">
              <CrownIcon />
              <span>{SHOP.name}</span>
            </b>
            <p>Premium Homemade Food &amp; Frozen Specialities. Good food, happy moments.</p>
          </div>
          <div>
            <h3>Explore</h3>
            <ul className="footer-links">
              <li><a href="#/">Home</a></li>
              <li><a href="#/shop">Full menu</a></li>
              <li><a href="#/contact">Contact &amp; delivery</a></li>
            </ul>
          </div>
          <div>
            <h3>Order info</h3>
            <p>{SHOP.phone}</p>
            <p>{SHOP.address}</p>
            <p>{SHOP.hours}</p>
          </div>
        </div>

        {CREDITS.length > 0 && (
          <details className="credits">
            <summary>Photo credits (Wikimedia Commons &amp; Pexels)</summary>
            <ul>
              {CREDITS.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
        <p className="copyright">© {new Date().getFullYear()} {SHOP.name}. Homemade in Larkana.</p>
      </footer>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        summary={summary}
        setQty={setQty}
        onClear={clearCart}
        details={details}
        setDetails={setDetails}
        returnFocusRef={cartBtnRef}
      />

      {showTop && !cartOpen && (
        <button
          type="button"
          className="back-top"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUpIcon />
        </button>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </ErrorBoundary>
  )
}
