import {A} from '../../assets'
import {Btn, Card, Img} from '../../components/ui'
import {PageWrap} from '../../components/PageWrap'
import {services} from '../../data'
import {useEffect, useState} from 'react'
import {useSearchParams} from 'react-router-dom'
export function Services() {
  const [sp] = useSearchParams()
  const [c, setC] = useState(sp.get('cat') || 'All')
  const cs = ['All', ...new Set(services.map(s => s.cat))]
  useEffect(() => {
    setC(sp.get('cat') || 'All')
  }, [sp])
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-r from-pink-100 via-pink-50 to-pink-100">
        <img
          src={A.mk}
          alt="Makeup artist at work"
          className="absolute right-0 top-0 h-full w-full object-cover opacity-30 md:w-1/2 md:opacity-100 [mask-image:linear-gradient(to_right,transparent,black_40%)]"
        />
        <div className="fade-up relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 md:py-20">
          <h1 className="text-4xl font-bold text-[#2a1245] md:text-5xl">
            Beauty <em className="text-secondary">Services</em>
          </h1>
          <p className="mt-3 max-w-md text-gray-600">
            Professional beauty services for your special moments
          </p>
        </div>
      </section>
      <PageWrap>
        <div className="mb-4 flex flex-wrap gap-2">
          {cs.map(x => (
            <button
              key={x}
              onClick={() => setC(x)}
              className={`rounded-full border px-3 py-1 text-sm ${c === x ? 'border-primary bg-primary text-white' : ''}`}
            >
              {x}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services
            .filter(s => c === 'All' || s.cat === c)
            .map(s => (
              <Card
                key={s.id}
                className="group p-3 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <Img src={s.img} alt={s.name} className="h-44" />
                <h3 className="mt-2 font-medium">{s.name}</h3>
                <div className="text-sm font-semibold text-primary">
                  ₹{s.price.toLocaleString('en-IN')}
                </div>
                <Btn to="/login" className="mt-2 w-full">
                  Book Now
                </Btn>
              </Card>
            ))}
        </div>
      </PageWrap>
    </div>
  )
}
