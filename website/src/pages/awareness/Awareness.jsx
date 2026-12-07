import {Btn, Card} from '../../components/ui'
import {Reveal} from '../../components/Reveal'
import {SvgIcon} from '../../components/SvgIcon'
import {events} from '../../data'
import {ic} from '../../utils/icons'
import {useState} from 'react'
export function Awareness() {
  const [tag, setTag] = useState('All')
  const tags = ['All', ...new Set(events.map(e => e.tag))]
  const help = [
    [
      'Participate',
      'Join a workshop or drive and meet people who care.',
      'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
    ],
    [
      'Volunteer',
      'Give your time and skills to help us run events.',
      'M12 21C5 15 3 11 3 8a4.500 4.500 0 019-1 4.500 4.500 0 019 1c0 3-2 7-9 13z',
    ],
    [
      'Spread the word',
      'Invite friends and share our campaigns.',
      'M4 12v7h4l8 3V2L8 5H4zM19 9a4 4 0 010 6',
    ],
  ]
  return (
    <div className="bg-gradient-to-b from-pink-50 to-white pb-12">
      <section className="overflow-hidden bg-gradient-to-r from-pink-100 to-pink-50">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 py-12 md:grid-cols-2">
          <div>
            <h1 className="fade-up text-4xl font-bold text-[#2a1245] md:text-5xl">
              Make a <em className="text-secondary">Difference</em>
            </h1>
            <p className="fade-up mt-3 max-w-md text-gray-600" style={{animationDelay: '.1s'}}>
              Join our campaigns and social activities for women, health and the community. Every
              small step counts.
            </p>
            <div className="fade-up mt-6 flex flex-wrap gap-3" style={{animationDelay: '.2s'}}>
              <Btn to="/awareness/register" className="btn-sheen rounded-full px-6 py-3">
                Register for an event
              </Btn>
              <Btn
                variant="s"
                to="/awareness/register"
                className="rounded-full bg-white/70 px-6 py-3"
              >
                Become a volunteer
              </Btn>
            </div>
          </div>
          <div className="relative mx-auto hidden h-64 w-full max-w-md md:block">
            {events.map((e, i) => (
              <img
                key={e.id}
                src={e.img}
                alt={e.name}
                className="animate-float absolute h-44 w-36 rounded-2xl border-4 border-white object-cover shadow-xl"
                style={{
                  left: `${i * 30 + 4}%`,
                  top: `${i % 2 ? 36 : 0}px`,
                  animationDelay: `${i * 0.8}s`,
                  zIndex: i,
                }}
              />
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-10">
        <Reveal>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold text-[#2a1245]">Upcoming Events</h2>
            <div className="flex gap-2">
              {tags.map(t => (
                <button
                  key={t}
                  onClick={() => setTag(t)}
                  className={`rounded-full border px-4 py-1.5 text-sm transition ${tag === t ? 'border-primary bg-primary text-white' : 'bg-white text-gray-600 hover:border-primary'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </Reveal>
        <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events
            .filter(e => tag === 'All' || e.tag === tag)
            .map((e, i) => {
              const [d, m, y] = e.date.split(' ')
              return (
                <Reveal key={e.id} delay={i * 120} className="h-full">
                  <Card className="group flex h-full flex-col overflow-hidden border-pink-100 shadow-md transition hover:-translate-y-1 hover:shadow-xl">
                    <div className="relative h-64 overflow-hidden bg-pink-100">
                      <img
                        src={e.img}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-xl"
                      />
                      <img
                        src={e.img}
                        alt={e.name}
                        loading="lazy"
                        className="relative h-full w-full object-contain transition duration-700 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-white">
                        {e.tag}
                      </span>
                      <div className="absolute right-3 top-3 rounded-xl bg-white px-3 py-1.5 text-center shadow">
                        <div className="text-lg font-bold leading-none text-primary">{d}</div>
                        <div className="text-[11px] text-gray-500">{m}</div>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-lg font-bold text-[#2a1245]">{e.name}</h3>
                      <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                        <span className="text-primary">
                          <SvgIcon d={ic.cal} />
                        </span>
                        {e.date} - {e.place}
                      </div>
                      <p className="mt-2 text-sm text-gray-500">
                        Free to join. Open to individuals and organizations.
                      </p>
                      <Btn
                        to={`/awareness/register?e=${e.id}`}
                        className="mt-auto w-full gap-2 rounded-xl bg-gradient-to-r from-primary to-secondary py-3 hover:opacity-90"
                        style={{marginTop: '1.25rem'}}
                      >
                        Register Now <SvgIcon d={ic.arr} />
                      </Btn>
                    </div>
                  </Card>
                </Reveal>
              )
            })}
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-14">
        <Reveal>
          <h2 className="mb-6 text-center text-2xl font-bold text-[#2a1245]">How you can help</h2>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-3">
          {help.map(([t, x, d], i) => (
            <Reveal key={t} delay={i * 120}>
              <Card className="h-full border-pink-100 p-6 text-center transition hover:-translate-y-1 hover:shadow-lg">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-pink-100 text-primary">
                  <SvgIcon d={d} className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-bold">{t}</h3>
                <p className="mt-1 text-sm text-gray-500">{x}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  )
}
