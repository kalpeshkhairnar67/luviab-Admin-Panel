import {SvgIcon} from '../../components/SvgIcon'
import {useAuth} from '../../auth'
import {useEffect, useState} from 'react'
export function OfferStrip() {
  const {notify} = useAuth()
  const [i, setI] = useState(0)
  const offers = [
    ['LAVIAB10', 'Extra 10% off up to \u20b9500 on orders above \u20b93,000'],
    ['FREESHIP', 'Free shipping on all orders above \u20b9999'],
    ['WALLET5', 'Add \u20b95,000 to your wallet and get a \u20b9250 bonus'],
  ]
  useEffect(() => {
    const t = setInterval(() => setI(x => (x + 1) % offers.length), 4000)
    return () => clearInterval(t)
  }, [])
  const [code, text] = offers[i]
  const move = d => setI((i + d + offers.length) % offers.length)
  const copy = () => {
    try {
      navigator.clipboard && navigator.clipboard.writeText(code)
    } catch (e) {}
    notify(`Code ${code} copied`)
  }
  return (
    <div className="relative flex items-center rounded-2xl border-2 border-pink-300 bg-white px-12 py-4 shadow-sm">
      <button
        aria-label="Previous offer"
        onClick={() => move(-1)}
        className="absolute left-2 flex h-8 w-8 items-center justify-center rounded-full border text-primary hover:bg-pink-50"
      >
        &#8249;
      </button>
      <div
        key={i}
        className="fade-up flex flex-1 flex-col items-center justify-center gap-3 text-center sm:flex-row sm:text-left"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pink-100 text-primary">
          <SvgIcon d="M20 12l-8 8-9-9V4h7zM8 8h.01" className="h-5 w-5" />
        </span>
        <div className="flex-1 text-sm font-bold text-[#2a1245] sm:text-lg">{text}</div>
        <button
          onClick={copy}
          className="shrink-0 rounded-lg border-2 border-dashed border-primary px-4 py-1.5 text-sm font-bold tracking-wider text-primary hover:bg-pink-50"
        >
          {code} <span className="ml-1 text-xs font-medium text-gray-500">Copy</span>
        </button>
      </div>
      <button
        aria-label="Next offer"
        onClick={() => move(1)}
        className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-full border text-primary hover:bg-pink-50"
      >
        &#8250;
      </button>
    </div>
  )
}
