import {Btn, Card, Img, Stars} from '../../components/ui'
import {Link} from 'react-router-dom'
import {Mrp, Off} from './PriceTags'
import {isLow, isOut} from '../../data'
import {pct} from '../../utils/format'
import {useAuth} from '../../auth'
import {useState} from 'react'
export const ProdCard = ({p}) => {
  const {addToCart, wishlist, toggleWish} = useAuth()
  const w = wishlist.includes(p.id)
  const out = isOut(p)
  const [added, setAdded] = useState(false)
  const handleAdd = () => {
    if (out) return
    addToCart(p)
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }
  return (
    <Card className="group relative p-3 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-pink-100">
      <div className="relative">
        <Off p={p} />
        {p.custom && (
          <span
            className={`absolute left-2 z-10 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-white shadow ${pct(p) > 0 ? 'top-10' : 'top-2'}`}
          >
            NEW
          </span>
        )}
        <button
          type="button"
          aria-label={w ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={w}
          onClick={() => toggleWish(p)}
          className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow transition hover:scale-110"
        >
          <svg
            viewBox="0 0 24 24"
            className={`h-4 w-4 ${w ? 'text-secondary' : 'text-gray-500'}`}
            fill={w ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 21C5 15 3 11 3 8a4.5 4.5 0 019-1 4.5 4.5 0 019 1c0 3-2 7-9 13z" />
          </svg>
        </button>
        <Link to={`/products/${p.id}`} className="block overflow-hidden rounded-lg">
          <Img src={p.img} alt={p.name} className="aspect-square transition-transform duration-500 group-hover:scale-105" />
        </Link>
        {out && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-white/60">
            <span className="rounded-full bg-gray-800 px-3 py-1 text-xs font-semibold text-white">
              Out of stock
            </span>
          </div>
        )}
      </div>
      <Link to={`/products/${p.id}`}>
        <h3 className="mt-2 text-sm font-medium">{p.name}</h3>
      </Link>
      <div className="text-xs text-gray-500">{p.defSize}</div>
      <Stars n={p.rating} />
      <div className="text-sm font-semibold text-primary">
        &#8377;{p.price.toLocaleString('en-IN')}
        <Mrp p={p} />
      </div>
      {out ? (
        <div className="text-xs font-semibold text-red-600">Out of stock</div>
      ) : (
        isLow(p) && <div className="text-xs font-semibold text-amber-600">Only {p.stock} left</div>
      )}
      <Btn
        className={`mt-2 w-full transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${added ? 'scale-95 !bg-green-500' : ''}`}
        disabled={out}
        onClick={handleAdd}
      >
        {out ? 'Out of stock' : added ? '✓ Added!' : 'Add to Cart'}
      </Btn>
    </Card>
  )
}
