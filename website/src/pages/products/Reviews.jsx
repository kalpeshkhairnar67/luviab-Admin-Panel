import {Link} from 'react-router-dom'
import {ReviewForm} from './ReviewForm'
import {Stars} from '../../components/ui'
import {revCount, seedReviews} from '../../data'
import {useAuth} from '../../auth'
const dist = avg => {
  const w = [5, 4, 3, 2, 1].map(k => Math.exp(-Math.pow(k - (avg + 0.3), 2) / 1.2))
  const t = w.reduce((a, b) => a + b, 0)
  return w.map(x => Math.round((x / t) * 100))
}

export function Reviews({p}) {
  const {user, orders, reviews} = useAuth()
  const all = reviews[p.id] || []
  const mine = all.filter(r => r.status === undefined || r.status === 'Approved')
  const base = revCount[p.id] || 50
  const total = base + mine.length
  const avg = (p.rating * base + mine.reduce((a, r) => a + r.rating, 0)) / total
  const d = dist(avg)
  const delivered =
    user && orders.some(o => o.status === 'Delivered' && o.items.some(i => i.id === p.id))
  const open =
    user &&
    !delivered &&
    orders.find(o => o.status !== 'Cancelled' && o.items.some(i => i.id === p.id))
  const done = user && all.some(r => r.email === user.email)
  const pend = user ? all.filter(r => r.status === 'Pending' && r.email === user.email) : []
  const list = [...pend, ...mine, ...seedReviews(p)]
  let gate
  if (!user)
    gate = (
      <p className="rounded-xl border p-4 text-sm text-gray-600">
        Bought this product?{' '}
        <Link to="/login" className="font-semibold text-primary underline">
          Login
        </Link>{' '}
        to review it once it is delivered.
      </p>
    )
  else if (done)
    gate = (
      <p className="rounded-xl border bg-green-50 p-4 text-sm text-green-700">
        Thanks, you have already reviewed this product.
      </p>
    )
  else if (delivered) gate = <ReviewForm p={p} />
  else if (open)
    gate = (
      <p className="rounded-xl border p-4 text-sm text-gray-600">
        Your order {open.id} is <b>{open.status}</b>. You can review this product after it is
        delivered.
      </p>
    )
  else
    gate = (
      <p className="rounded-xl border p-4 text-sm text-gray-600">
        Only customers who have received this product can write a review. It will be enabled after
        your order is delivered.
      </p>
    )
  return (
    <section id="reviews" className="mt-12">
      <h2 className="mb-5 text-2xl font-bold">Customer reviews</h2>
      <div className="grid gap-8 md:grid-cols-[260px_1fr]">
        <div>
          <div className="flex items-end gap-2">
            <span className="text-5xl font-bold">{avg.toFixed(1)}</span>
            <span className="pb-1 text-sm text-gray-500">out of 5</span>
          </div>
          <Stars n={Number(avg.toFixed(1))} />
          <div className="mt-1 text-sm text-gray-500">{total} ratings</div>
          <div className="mt-4 space-y-2">
            {[5, 4, 3, 2, 1].map((k, i) => (
              <div key={k} className="flex items-center gap-2 text-xs">
                <span className="w-8 text-primary">{k} star</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-200">
                  <div className="h-full rounded-full bg-amber-400" style={{width: `${d[i]}%`}} />
                </div>
                <span className="w-8 text-right text-gray-500">{d[i]}%</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          {gate}
          <div className="mt-6 space-y-5">
            {list.map(r => (
              <div key={r.id} className="border-b pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 font-semibold uppercase text-primary">
                    {r.name[0]}
                  </span>
                  <div>
                    <div className="text-sm font-semibold">{r.name}</div>
                    {r.verified && <div className="text-xs text-accent">Verified purchase</div>}
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-sm text-amber-500">
                    {'\u2605'.repeat(r.rating)}
                    {'\u2606'.repeat(5 - r.rating)}
                  </span>
                  <b className="text-sm">{r.title}</b>
                </div>
                <div className="text-xs text-gray-500">
                  Reviewed on {r.date}
                  {r.status === 'Pending' && (
                    <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-amber-700">
                      Pending admin approval
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-gray-700">{r.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-400">Sample reviews are shown for layout preview.</p>
        </div>
      </div>
    </section>
  )
}
