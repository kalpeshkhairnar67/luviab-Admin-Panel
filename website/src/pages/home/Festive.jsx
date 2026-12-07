import {A} from '../../assets'
import {Promo} from './Promo'
import {Reveal} from '../../components/Reveal'
export function Festive() {
  const items = [
    [A.flowers, 'Up To 36% Off', 'Skincare essentials', '/products?cat=Skincare', 'FESTIVE SALE'],
    [
      A.makeup,
      'Makeup Must-Haves',
      'Lipsticks, palettes and more',
      '/products?cat=Makeup',
      'BESTSELLERS',
    ],
    [
      A.kit,
      'Bonus Gifts',
      'With every order above \u20b92,999',
      '/products?cat=Beauty Kits',
      'FREE GIFT',
    ],
  ]
  return (
    <section className="bg-[#f6e7c9]">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mb-6 flex items-center justify-center gap-3 text-center">
            <span className="animate-twinkle text-xl text-secondary">&#10022;</span>
            <h2 className="font-serif text-2xl font-bold tracking-wide text-[#8c1d4f] sm:text-3xl">
              CELEBRATION MODE: ON
            </h2>
            <span className="animate-twinkle text-xl text-secondary">&#10022;</span>
          </div>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-3">
          {items.map(([img, t, s, to, tag], i) => (
            <Reveal key={t} delay={i * 120}>
              <Promo img={img} t={t} s={s} to={to} tag={tag} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
