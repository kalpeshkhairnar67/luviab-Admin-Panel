import {Btn} from '../ui'
import {Link, useNavigate} from 'react-router-dom'
import {useAuth} from '../../auth'
import {useState} from 'react'
const menu = [
  ['/account', 'My Profile'],
  ['/account/orders', 'My Orders & Tracking'],
  ['/account/wallet', 'Wallet'],
  ['/account/registrations', 'Competitions & Events'],
]

export function ProfileMenu() {
  const {user, logout} = useAuth()
  const [o, setO] = useState(false)
  const go = useNavigate()
  return (
    <div
      className="relative"
      onMouseEnter={() => setO(true)}
      onMouseLeave={() => setO(false)}
      onKeyDown={e => e.key === 'Escape' && setO(false)}
    >
      <button
        type="button"
        aria-label="Profile"
        aria-haspopup="true"
        aria-expanded={o}
        onClick={() => setO(!o)}
        className="flex items-center gap-1.5 text-gray-700 transition hover:text-primary"
      >
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full ${user ? 'bg-primary text-white' : 'border-2 border-current'}`}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[18px] w-[18px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7" />
          </svg>
        </span>
        <span className="hidden text-sm sm:inline">Profile</span>
      </button>
      {o && (
        <div className="absolute right-0 top-full z-50 w-64 pt-2" role="menu">
          <div className="rounded-xl border bg-white p-3 shadow-xl">
            {user ? (
              <>
                <div className="px-2 pb-2">
                  <div className="truncate font-semibold">{user.name}</div>
                  <div className="truncate text-xs text-gray-500">{user.email}</div>
                </div>
                {menu.map(([t, x]) => (
                  <Link
                    key={t}
                    to={t}
                    onClick={() => setO(false)}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-pink-50"
                  >
                    {x}
                  </Link>
                ))}
                <Link
                  to="/wishlist"
                  onClick={() => setO(false)}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-pink-50"
                >
                  Wishlist
                </Link>
                <button
                  onClick={() => {
                    logout()
                    setO(false)
                    go('/')
                  }}
                  className="mt-1 block w-full rounded-lg border-t px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <div className="font-semibold">Welcome</div>
                <p className="mt-1 text-xs text-gray-500">
                  Log in to track orders, use your wallet and save your wishlist.
                </p>
                <Btn to="/login" onClick={() => setO(false)} className="mt-3 w-full">
                  Login / Register
                </Btn>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
