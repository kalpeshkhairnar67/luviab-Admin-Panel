import {Link, NavLink, useLocation} from 'react-router-dom'
import {Logo} from './Logo'
import {MegaPanel} from './MegaPanel'
import {ProfileMenu} from './ProfileMenu'
import {useAuth} from '../../auth'
import {useState} from 'react'

const nav = [
  ['/', 'Home'],
  ['/products', 'Products'],
  ['/services', 'Services'],
  ['/competitions', 'Competitions'],
  ['/awareness', 'Awareness & Social Work'],
]

const subnav = [
  ['Makeup', '/products?cat=Makeup', <svg viewBox="0 0 24 24" className="h-5 w-5 text-pink-500" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 3C8 3 5 6 5 9c0 2 1 3.5 2.5 4.5L9 21h6l1.5-7.5C18 12.5 19 11 19 9c0-3-3-6-7-6z"/><path d="M9 21h6"/></svg>],
  ['Skincare', '/products?cat=Skincare', <svg viewBox="0 0 24 24" className="h-5 w-5 text-sky-400" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7c-1.5 2-2 3.5-2 5s.5 3 2 4c1.5-1 2-2.5 2-4s-.5-3-2-5z"/></svg>],
  ['Hair Care', '/products?cat=Hair Care', <svg viewBox="0 0 24 24" className="h-5 w-5 text-amber-500" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 3c0 5 2 7 2 10s-2 5-2 8"/><path d="M12 3c0 5 2 7 2 10s-2 5-2 8"/><path d="M17 3c0 5-2 7-2 10s2 5 2 8"/></svg>],
  ['Fragrance', '/products?cat=Fragrance', <svg viewBox="0 0 24 24" className="h-5 w-5 text-violet-500" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="7" y="10" width="10" height="11" rx="2"/><path d="M9 10V8a3 3 0 016 0v2"/><path d="M12 4v2"/><path d="M8 6c1-1 2-1.5 4-1.5S15 5 16 6"/></svg>],
  ['Beauty Tools', '/products?cat=Beauty Tools', <svg viewBox="0 0 24 24" className="h-5 w-5 text-rose-500" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M14.5 2.5c1.5 1.5 1.5 4 0 5.5L6 16.5 3.5 21 8 18.5l8.5-8.5c1.5-1.5 4-1.5 5.5 0"/><path d="M15 6l3 3"/></svg>],
  ['Beauty Kits', '/products?cat=Beauty Kits', <svg viewBox="0 0 24 24" className="h-5 w-5 text-emerald-500" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="9" width="18" height="13" rx="2"/><path d="M8 9V7a4 4 0 018 0v2"/><path d="M12 13v4"/><path d="M10 15h4"/></svg>],
  ['Salon Services', '/services', <svg viewBox="0 0 24 24" className="h-5 w-5 text-orange-400" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M20 7H4a2 2 0 00-2 2v9a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M16 3l-4 4-4-4"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>],
]

export function Navbar() {
  const {cart, wishlist} = useAuth()
  const count = cart.reduce((a, c) => a + c.q, 0)
  const [open, setOpen] = useState(false)
  const [mega, setMega] = useState('')
  const {pathname} = useLocation()
  const promo = pathname === '/' || pathname.startsWith('/products')

  return (
    <header className="sticky top-0 z-30 border-b bg-white">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-2 sm:px-6 lg:px-10">
        <Logo />
        <nav className="ml-8 hidden flex-1 items-center gap-6 text-sm lg:flex">
          {nav.map(([t, l]) => (
            <NavLink
              key={t}
              to={t}
              end={t === '/'}
              className={({isActive}) =>
                `py-1 ${isActive ? 'border-b-2 border-primary font-semibold text-primary' : 'text-gray-600 hover:text-primary'}`
              }
            >
              {l}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 sm:gap-5">
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="hidden items-center gap-1.5 text-sm text-gray-600 hover:text-primary sm:flex"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 21C5 15 3 11 3 8a4.5 4.5 0 019-1 4.5 4.5 0 019 1c0 3-2 7-9 13z" />
            </svg>
            <span className="hidden lg:inline">Wishlist</span>
            <span>({wishlist.length})</span>
          </Link>
          <Link to="/cart" className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-primary">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 4h2l2 11h11l2-8H6" />
              <circle cx="9" cy="19" r="1.2" />
              <circle cx="17" cy="19" r="1.2" />
            </svg>
            <span className="hidden sm:inline">Cart</span>
            <span>({count})</span>
          </Link>
          <ProfileMenu />
          <button
            aria-label="Menu"
            onClick={() => setOpen(!open)}
            className="rounded-lg border p-2 text-primary lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} />
            </svg>
          </button>
        </div>
      </div>
      {promo && (
        <div
          className="relative hidden border-t md:block"
          onMouseLeave={() => setMega('')}
          onKeyDown={e => e.key === 'Escape' && setMega('')}
        >
          <div className="mx-auto flex max-w-[1440px] items-center gap-6 overflow-x-auto px-4 py-2 text-[13px] text-gray-600 sm:px-6 lg:px-10 no-scrollbar">
            {subnav.map(([t, to, icon]) => (
              <Link
                key={t}
                to={to}
                onMouseEnter={() => setMega(t)}
                onFocus={() => setMega(t)}
                onClick={() => setMega('')}
                aria-haspopup="true"
                aria-expanded={mega === t}
                className={`shrink-0 flex flex-col items-center gap-1 border-b-2 py-0.5 transition ${mega === t ? 'border-primary text-primary' : 'border-transparent hover:text-primary'}`}
              >
                {icon}
              </Link>
            ))}
            <Link
              to="/products?offers=1"
              onMouseEnter={() => setMega('')}
              className="ml-auto shrink-0 rounded bg-gradient-to-r from-primary to-secondary px-3 py-0.5 text-[11px] font-bold tracking-wider text-white"
            >
              OFFERS
            </Link>
          </div>
          {mega && <MegaPanel cat={mega} onClose={() => setMega('')} />}
        </div>
      )}
      {open && (
        <nav className="border-t bg-white px-4 pb-4 pt-2 lg:hidden">
          {nav.map(([t, l]) => (
            <NavLink
              key={t}
              to={t}
              end={t === '/'}
              className={({isActive}) =>
                `block rounded-lg px-3 py-3 text-sm ${isActive ? 'bg-pink-50 font-semibold text-primary' : 'text-gray-700'}`
              }
            >
              {l}
            </NavLink>
          ))}
          <NavLink to="/wishlist" className="block rounded-lg px-3 py-3 text-sm text-gray-700 sm:hidden">
            Wishlist ({wishlist.length})
          </NavLink>
        </nav>
      )}
    </header>
  )
}
