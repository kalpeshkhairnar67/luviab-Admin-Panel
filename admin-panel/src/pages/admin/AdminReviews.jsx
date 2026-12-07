import {Badge, Btn, Card} from '../../components/ui'
import {PageHead, SearchBox, Tabs, match} from '../../components/admin'
import {products} from '../../data'
import {useAuth} from '../../auth'
import {useSearchParams} from 'react-router-dom'
import {useState} from 'react'
export function AdminReviews() {
  const {reviews, setReviewStatus} = useAuth()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('status') || 'Pending'
  const [q, setQ] = useState('')
  const rows = Object.entries(reviews).flatMap(([pid, list]) =>
    list.map(r => ({...r, pid: Number(pid), status: r.status || 'Approved'})),
  )
  const pname = r => (products.find(x => x.id === r.pid) || {}).name || ''
  const shown = rows.filter(
    r => (tab === 'All' || r.status === tab) && match(q, [r.name, pname(r)]),
  )
  return (
    <div>
      <PageHead
        icon="star"
        title="Product reviews"
        sub="Approve or reject reviews written by buyers."
      />
      <Tabs
        value={tab}
        onChange={t => setSp({status: t})}
        tabs={['Pending', 'Approved', 'Rejected', 'All'].map(t => [
          t,
          t,
          t === 'All' ? rows.length : rows.filter(r => r.status === t).length,
        ])}
      />
      <SearchBox
        className="mb-4 max-w-xl"
        value={q}
        onChange={setQ}
        placeholder="Search by reviewer or product name..."
      />
      {!shown.length ? (
        <Card className="rounded-2xl p-10 text-center text-sm text-gray-500">
          No {tab === 'All' ? '' : tab.toLowerCase() + ' '}reviews found. Reviews written by buyers
          after delivery appear here for approval.
        </Card>
      ) : (
        <div className="space-y-3">
          {shown.map(r => (
            <Card key={r.id} className="rounded-2xl p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{pname(r) || 'Product'}</div>
                  <div className="text-xs text-gray-500">
                    {r.name} ({r.email}) - {r.date}
                  </div>
                </div>
                <Badge s={r.status} />
              </div>
              <div className="mt-2 text-sm">
                <span className="text-amber-500">
                  {'\u2605'.repeat(r.rating)}
                  {'\u2606'.repeat(5 - r.rating)}
                </span>{' '}
                <b>{r.title}</b>
              </div>
              <p className="mt-1 text-sm text-gray-700">{r.text}</p>
              {r.status === 'Pending' && (
                <div className="mt-3 flex gap-2">
                  <Btn onClick={() => setReviewStatus(r.pid, r.id, 'Approved')}>Approve</Btn>
                  <Btn variant="s" onClick={() => setReviewStatus(r.pid, r.id, 'Rejected')}>
                    Reject
                  </Btn>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
