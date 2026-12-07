import {A} from '../../assets'
import {Img} from '../ui'
import {Link} from 'react-router-dom'
import {mega, megaSalon, products, services} from '../../data'
const catImg = {
  Makeup: A.makeup,
  Skincare: A.flowers,
  'Hair Care': A.argan,
  Fragrance: A.rose,
  'Beauty Tools': A.brushes,
  'Beauty Kits': A.kit,
  'Salon Services': A.facial,
}

export function MegaPanel({cat, onClose}) {
  const salon = cat === 'Salon Services'
  const groups = salon ? megaSalon : mega[cat].map(([t, i]) => [t, null, i])
  const count = i => products.filter(p => p.cat === cat && p.sub === i).length
  const total = salon ? services.length : products.filter(p => p.cat === cat).length
  return (
    <div className="absolute inset-x-0 top-full z-40 border-t bg-white shadow-2xl" role="menu">
      <div className="mx-auto flex max-w-[1440px] gap-8 px-4 py-6 sm:px-6 lg:px-10">
        <div
          className="grid flex-1 gap-8"
          style={{gridTemplateColumns: `repeat(${groups.length},minmax(0,1fr))`}}
        >
          {groups.map(([title, sc, items]) => (
            <div key={title}>
              <Link
                onClick={onClose}
                to={
                  salon
                    ? `/services?cat=${encodeURIComponent(sc)}`
                    : `/products?cat=${encodeURIComponent(cat)}`
                }
                className="mb-2 block text-sm font-bold text-primary hover:underline"
              >
                {title}
              </Link>
              {items.map(i => {
                const n = salon ? 0 : count(i)
                return (
                  <Link
                    key={i}
                    onClick={onClose}
                    to={
                      salon
                        ? `/services?cat=${encodeURIComponent(sc)}`
                        : `/products?cat=${encodeURIComponent(cat)}&sub=${encodeURIComponent(i)}`
                    }
                    className={`block py-1 text-sm transition hover:text-primary ${n || salon ? 'text-gray-800' : 'text-gray-400'}`}
                  >
                    {i}
                    {n > 0 && <span className="ml-1 text-xs text-gray-400">({n})</span>}
                  </Link>
                )
              })}
            </div>
          ))}
        </div>
        <Link
          onClick={onClose}
          to={salon ? '/services' : `/products?cat=${encodeURIComponent(cat)}`}
          className="group hidden w-60 shrink-0 overflow-hidden rounded-xl border lg:block"
        >
          <Img src={catImg[cat]} alt={cat} className="h-36 rounded-none" />
          <div className="p-3">
            <div className="font-semibold">Shop all {cat}</div>
            <div className="text-xs text-gray-500">
              {total} {salon ? 'services' : 'products'}
            </div>
            <span className="mt-2 inline-block text-xs font-semibold text-primary">
              View all &rarr;
            </span>
          </div>
        </Link>
      </div>
    </div>
  )
}
