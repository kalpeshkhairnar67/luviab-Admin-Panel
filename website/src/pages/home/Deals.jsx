import {Btn} from '../../components/ui'
import {Countdown} from '../../_unused/Countdown'
import {ProdCard} from '../products/ProdCard'
import {Reveal} from '../../components/Reveal'
import {pct} from '../../utils/format'
import {products} from '../../data'
export function Deals() {
  const list = products
    .filter(p => p.old)
    .sort((a, b) => pct(b) - pct(a))
    .slice(0, 4)
  return (
    <section className="bg-gradient-to-b from-pink-200 via-pink-50 to-white">
      <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-10 sm:px-6 lg:px-10">
        <Reveal>
          <div className="text-center">
            <h2 className="font-serif text-3xl font-extrabold tracking-wide text-[#2a1245] sm:text-4xl">
              BIG DEALS, INCOMING!
            </h2>
            <p className="mt-1 text-xs font-semibold tracking-[0.25em] text-gray-600">
              GET YOUR CARTS READY.
            </p>
            <div className="mt-3 text-xs text-gray-500">Sale ends in</div>
            <Countdown />
          </div>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={i * 100}>
              <ProdCard p={p} />
            </Reveal>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Btn to="/products?offers=1" variant="s" className="rounded-full px-6 py-3">
            View all offers
          </Btn>
        </div>
      </div>
    </section>
  )
}
