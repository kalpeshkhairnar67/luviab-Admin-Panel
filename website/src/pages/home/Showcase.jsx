import {A} from '../../assets'
import {Link} from 'react-router-dom'
import {Reveal} from '../../components/Reveal'
import {SvgIcon} from '../../components/SvgIcon'
import {ic} from '../../utils/icons'
import {useEffect, useRef, useState} from 'react'
export function Showcase() {
  const v = useRef()
  const [playing, setPlaying] = useState(true)
  const [pr, setPr] = useState(0)
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      v.current && v.current.pause()
      setPlaying(false)
    }
  }, [])
  const toggle = () => {
    const el = v.current
    if (!el) return
    if (el.paused) {
      el.play()
      setPlaying(true)
    } else {
      el.pause()
      setPlaying(false)
    }
  }
  return (
    <section className="bg-gradient-to-b from-white to-pink-50/60">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <Reveal>
          <div className="group relative overflow-hidden rounded-2xl shadow-xl shadow-pink-200/60 ring-1 ring-pink-100">
            <video
              ref={v}
              src={A.showvideo}
              poster={A.showposter}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onTimeUpdate={e =>
                setPr(e.target.duration ? (e.target.currentTime / e.target.duration) * 100 : 0)
              }
              className="aspect-[4/5] w-full object-cover sm:aspect-[16/7] lg:aspect-[12/5]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10 sm:bg-gradient-to-r sm:from-black/40 sm:via-transparent sm:to-transparent" />
            <div className="animate-shine pointer-events-none absolute inset-y-0 -left-1/4 w-1/5 bg-white/20 blur-md" />
            <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-primary backdrop-blur sm:left-8 sm:top-6">
              <span className="animate-twinkle">&#10022;</span>Trending now
            </span>
            <button
              onClick={toggle}
              aria-label={playing ? 'Pause video' : 'Play video'}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-primary shadow transition hover:scale-105 hover:bg-white sm:right-8 sm:top-6"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                {playing ? (
                  <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                ) : (
                  <path d="M8 5l11 7-11 7z" />
                )}
              </svg>
            </button>
            <div className="absolute bottom-5 left-4 max-w-[60%] text-white sm:bottom-9 sm:left-8 sm:max-w-sm">
              <div className="text-[11px] font-semibold tracking-[0.25em] text-pink-200">
                SIGNATURE FRAGRANCES
              </div>
              <h2 className="mt-1 font-serif text-2xl font-bold leading-tight drop-shadow sm:text-4xl">
                Beauty that <em className="text-pink-200">moves</em> you
              </h2>
              <p className="mt-2 hidden text-sm text-white/85 sm:block">
                Scents that tell your story, from everyday florals to special-occasion classics.
              </p>
            </div>
            <Link
              to="/products?cat=Fragrance"
              className="group/b absolute bottom-5 right-4 flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-primary shadow-lg transition hover:scale-105 sm:bottom-9 sm:right-8 sm:px-6 sm:py-3"
            >
              Shop Now{' '}
              <span className="transition group-hover/b:translate-x-1">
                <SvgIcon d={ic.arr} />
              </span>
            </Link>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
              <div className="h-full bg-white/80" style={{width: `${pr}%`}} />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
