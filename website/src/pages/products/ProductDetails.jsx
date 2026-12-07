
import {Btn, Card, Stars} from '../../components/ui'
import {Link, useNavigate, useParams, useSearchParams} from 'react-router-dom'
import {Off} from './PriceTags'
import {ProdCard} from './ProdCard'
import {Reviews} from './Reviews'
import {SvgIcon} from '../../components/SvgIcon'
import {info, isLow, isOut, products, revCount, sizeOf} from '../../data'
import {rs} from '../../utils/format'
import {rules} from '../../validate'
import {useAuth} from '../../auth'
import {useEffect, useState} from 'react'
import VirtualTryOn from '../../components/virtual-tryon/VirtualTryOn'

const perks = [
  [
    'Free delivery',
    'M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
  ],
  ['7-day returns', 'M4 4v6h6M5 14a8 8 0 0014 2M19 10A8 8 0 005 8'],
  ['Secure payment', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  ['Authentic products', 'M5 12l4 4 10-10'],
]

const offers = [
  ['Coupon', 'Extra 10% off up to ₹500 on orders above ₹3,000. Code LAVIAB10'],
  ['Free delivery', 'Free shipping on all orders above ₹999'],
  ['Wallet bonus', 'Add ₹5,000 to your wallet and get a ₹250 bonus'],
]

export function ProductDetails() {
  const {id} = useParams()
  const p = products.find(x => x.id == id)
  const go = useNavigate()
  const {addToCart, reviews, wishlist, toggleWish} = useAuth()
  const [sp] = useSearchParams()

  const [vi, setVi] = useState(0)
  const [qty, setQty] = useState(1)
  const [sz, setSz] = useState(p ? p.defSize : '')
  const [zoom, setZoom] = useState(null)
  const [pin, setPin] = useState('')
  const [pe, setPe] = useState('')
  const [eta, setEta] = useState('')
  const [showTryOn, setShowTryOn] = useState(false)

  useEffect(() => {
    setVi(0)
    setQty(1)
    setEta('')
    setPe('')
    setSz(p ? p.defSize : '')
    setShowTryOn(false)

    if (!sp.get('review')) window.scrollTo(0, 0)
  }, [id])

  useEffect(() => {
    if (sp.get('review'))
      setTimeout(
        () =>
          document.getElementById('reviews') &&
          document.getElementById('reviews').scrollIntoView({behavior: 'smooth'}),
        400,
      )
  }, [id])

  if (!p)
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <Btn to="/products" className="mt-4">
          Back to products
        </Btn>
      </div>
    )

  const out = isOut(p)
  const cur = sizeOf(p, sz) || p.sizes[0]
  const cp = cur.old ? Math.round((1 - cur.price / cur.old) * 100) : 0
  const wished = wishlist.includes(p.id)
  const inf = info[p.id] || {bullets: []}
  const all = reviews[p.id] || []
  const mine = all.filter(r => r.status === undefined || r.status === 'Approved')
  const base = revCount[p.id] || 50
  const total = base + mine.length
  const avg = (p.rating * base + mine.reduce((a, r) => a + r.rating, 0)) / total

  const productText = `${p.cat || ''} ${p.name || ''}`.toLowerCase()

  const tryOnType =
  /lip balm|lipbalm/.test(productText)
    ? 'lipstick'
    : /lip gloss|lipgloss/.test(productText)
      ? 'lipgloss'
      : /lipstick|lip color|lip colour/.test(productText)
        ? 'lipstick'
        : /blush/.test(productText)
          ? 'blush'
          : /foundation|concealer/.test(productText)
            ? 'foundation'
            : /eyeliner|kajal/.test(productText)
              ? 'eyeliner'
              : /eyeshadow|eye shadow/.test(productText)
                ? 'eyeshadow'
                : null

  const views =
    p.gallery && p.gallery.length
      ? p.gallery.map((g, i) => ({
          src: g.src,
          label: g.label || `View ${i + 1}`,
          pos: '50% 50%',
          s: 1,
        }))
      : [
          {label: 'Front', pos: '50% 50%', s: 1},
          {label: 'Close-up', pos: '50% 15%', s: 1.9},
          {label: 'Detail', pos: '50% 85%', s: 1.9},
        ]

  const v = views[vi]

  const check = e => {
    e.preventDefault()
    const m = rules.pin(pin)
    setPe(m)

    if (m) {
      setEta('')
      return
    }

    const d = new Date()
    d.setDate(d.getDate() + 4)
    setEta(
      d.toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    )
  }

  const rel = [
    ...products.filter(x => x.cat === p.cat && x.id !== p.id),
    ...products.filter(x => x.cat !== p.cat && x.id !== p.id),
  ].slice(0, 4)

  const rows = [
    ['Category', p.cat],
    ['Net quantity', cur.l],
    ['Suitable for', inf.type || '-'],
    ['Shelf life', '24 months'],
    ['Country of origin', 'India'],
  ]

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10">
      <div className="mb-4 text-xs text-gray-500">
        <Link to="/" className="hover:text-primary">
          Home
        </Link>{' '}
        /{' '}
        <Link to="/products" className="hover:text-primary">
          Products
        </Link>{' '}
        /{' '}
        <Link to={`/products?cat=${p.cat}`} className="hover:text-primary">
          {p.cat}
        </Link>{' '}
        / {p.name}
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <div className="flex gap-2 sm:flex-col">
            {views.map((x, i) => (
              <button
                key={i}
                type="button"
                title={x.label}
                aria-label={x.label}
                onClick={() => setVi(i)}
                onMouseEnter={() => setVi(i)}
                className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-white ${
                  i === vi ? 'border-primary' : 'border-gray-200'
                }`}
              >
                <img
                  src={x.src || p.img}
                  alt=""
                  className="h-full w-full object-cover"
                  style={{transform: `scale(${x.s})`, transformOrigin: x.pos}}
                />
              </button>
            ))}
          </div>

          <div className="min-w-0 flex-1">
            <div
              className="relative aspect-square cursor-zoom-in overflow-hidden rounded-xl border bg-white"
              onMouseMove={e => {
                const r = e.currentTarget.getBoundingClientRect()
                setZoom(
                  `${((e.clientX - r.left) / r.width) * 100}% ${
                    ((e.clientY - r.top) / r.height) * 100
                  }%`,
                )
              }}
              onMouseLeave={() => setZoom(null)}
            >
              <img
                src={v.src || p.img}
                alt={`${p.name} - ${v.label}`}
                className="h-full w-full object-cover transition-transform duration-200"
                style={{
                  transform: `scale(${v.s * (zoom ? 1.6 : 1)})`,
                  transformOrigin: zoom || v.pos,
                }}
              />

              <Off p={p} />

              <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-gray-600">
                {v.label}
              </span>
            </div>

            <div className="mt-2 hidden text-center text-xs text-gray-400 sm:block">
              Roll over the image to zoom
            </div>
          </div>
        </div>

        <div>
          <Link to={`/products?cat=${p.cat}`} className="text-sm text-primary">
            {p.cat}
          </Link>

          <h1 className="mt-1 text-2xl font-bold leading-snug text-[#1b1440] sm:text-3xl">
            {p.name}
          </h1>

          <a
            href="#reviews"
            onClick={e => {
              e.preventDefault()
              document.getElementById('reviews').scrollIntoView({behavior: 'smooth'})
            }}
            className="mt-2 flex items-center gap-2 text-sm"
          >
            <Stars n={Number(avg.toFixed(1))} />
            <span className="text-primary">({total} ratings)</span>
          </a>

          <div className="mt-4 border-t pt-4">
            <div className="flex items-baseline gap-3">
              {cp > 0 && (
                <span className="text-xl font-semibold text-secondary">-{cp}%</span>
              )}
              <span className="text-3xl font-bold">{rs(cur.price)}</span>
            </div>

            {cur.old && (
              <div className="text-sm text-gray-500">
                M.R.P.: <s>{rs(cur.old)}</s>
              </div>
            )}

            <div className="text-xs text-gray-500">Inclusive of all taxes</div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {offers.map(([t, d]) => (
              <div key={t} className="rounded-xl border p-3">
                <div className="text-sm font-bold">{t}</div>
                <p className="mt-1 text-xs text-gray-600">{d}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {perks.map(([t, d]) => (
              <div key={t} className="text-center text-xs text-gray-600">
                <span className="mx-auto mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-pink-100 text-primary">
                  <SvgIcon d={d} className="h-5 w-5" />
                </span>
                {t}
              </div>
            ))}
          </div>

          <form noValidate onSubmit={check} className="mt-5">
            <div className="text-sm font-medium">Check delivery</div>

            <div className="mt-1 flex gap-2">
              <input
                value={pin}
                onChange={e => {
                  setPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                  setPe('')
                }}
                inputMode="numeric"
                placeholder="Enter pincode"
                aria-label="Pincode"
                className={`w-40 rounded-lg border px-3 py-2 text-sm ${
                  pe ? 'border-red-400' : 'border-gray-300'
                }`}
              />

              <Btn variant="s" type="submit">
                Check
              </Btn>
            </div>

            {pe && <div className="mt-1 text-xs text-red-600">{pe}</div>}

            {eta && (
              <div className="mt-2 text-sm text-gray-700">
                <b className="text-accent">FREE delivery</b> by <b>{eta}</b>
              </div>
            )}
          </form>

          {p.sizes.length > 1 && (
            <div className="mt-5">
              <div className="text-sm font-medium">
                Size: <b>{cur.l}</b>
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                {p.sizes.map(s => (
                  <button
                    type="button"
                    key={s.l}
                    onClick={() => setSz(s.l)}
                    aria-pressed={s.l === cur.l}
                    className={`rounded-lg border-2 px-4 py-2 text-left text-sm transition ${
                      s.l === cur.l
                        ? 'border-primary bg-pink-50 text-primary'
                        : 'border-gray-200 hover:border-pink-300'
                    }`}
                  >
                    <div className="font-semibold">{s.l}</div>
                    <div className="text-xs">{rs(s.price)}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {out ? (
            <div className="mt-4">
              <div className="text-lg font-semibold text-red-600">Out of stock</div>
              <p className="text-sm text-gray-500">
                This product is currently unavailable. Add it to your wishlist and
                check back soon.
              </p>
            </div>
          ) : isLow(p) ? (
            <div className="mt-4 text-lg font-semibold text-amber-600">
              Only {p.stock} left in stock - order soon
            </div>
          ) : (
            <div className="mt-4 text-lg font-semibold text-accent">In stock</div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <select
              value={qty}
              onChange={e => setQty(Number(e.target.value))}
              aria-label="Quantity"
              className="rounded-lg border px-3 py-2.5 text-sm"
            >
              {Array.from(
                {length: Math.min(10, Math.max(1, p.stock ?? 10))},
                (_, k) => k + 1,
              ).map(n => (
                <option key={n} value={n}>
                  Qty: {n}
                </option>
              ))}
            </select>

            <Btn
              className="px-8 py-3 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={out}
              onClick={() => addToCart(p, qty, cur.l)}
            >
              {out ? 'Out of stock' : 'Add to Cart'}
            </Btn>

            <Btn
              variant="s"
              className="px-8 py-3 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={out}
              onClick={() => {
                addToCart(p, qty, cur.l)
                go('/cart')
              }}
            >
              Buy Now
            </Btn>

            <button
              type="button"
              onClick={() => toggleWish(p)}
              aria-pressed={wished}
              className="flex items-center gap-2 rounded-lg border-2 border-pink-200 px-5 py-3 text-sm font-medium text-primary transition hover:bg-pink-50"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill={wished ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 21C5 15 3 11 3 8a4.5 4.5 0 019-1 4.5 4.5 0 019 1c0 3-2 7-9 13z" />
              </svg>
              {wished ? 'In wishlist' : 'Add to Wishlist'}
            </button>
          </div>

          {tryOnType && (
            <button
              type="button"
              onClick={() => setShowTryOn(value => !value)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-pink-300 bg-pink-50 px-5 py-3 font-semibold text-primary transition hover:bg-pink-100"
            >
              <span>✨</span>
              {showTryOn ? 'Close Virtual Try-On' : 'Try This Makeup Virtually'}
            </button>
          )}
        </div>
      </div>

      {showTryOn && tryOnType && (
        <section className="mt-8 rounded-2xl border border-pink-200 bg-white p-4 shadow-sm sm:p-6">
          <VirtualTryOn
            productType={tryOnType}
            productName={p.name}
            compact
          />
        </section>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-xl font-bold">About this item</h2>

          <ul className="list-disc space-y-1.5 pl-5 text-sm text-gray-700">
            {inf.bullets.map(b => (
              <li key={b}>{b}</li>
            ))}
          </ul>

          <h3 className="mb-2 mt-6 text-lg font-bold">Description</h3>
          <p className="text-sm leading-6 text-gray-700">{inf.desc}</p>
        </div>

        <div>
          <h2 className="mb-3 text-xl font-bold">Product details</h2>

          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <tbody>
                {rows.map(([k, x], i) => (
                  <tr key={k} className={i % 2 ? 'bg-white' : 'bg-pink-50/50'}>
                    <td className="w-1/3 px-4 py-2.5 font-medium text-gray-600">
                      {k}
                    </td>
                    <td className="px-4 py-2.5">{x}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>

      <Reviews p={p} />

      <section className="mt-12">
        <h2 className="mb-5 text-2xl font-bold">You may also like</h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rel.map(x => (
            <ProdCard key={x.id} p={x} />
          ))}
        </div>
      </section>
    </div>
  )
}
