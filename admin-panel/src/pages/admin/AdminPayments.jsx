import {Badge, Btn, Card} from '../../components/ui'
import {PageHead, SearchBox, ATable as Table, Tabs, match} from '../../components/admin'
import {rs} from '../../utils/format'
import {useAuth} from '../../auth'
import {useSearchParams} from 'react-router-dom'
import {useState} from 'react'
export function AdminPayments() {
  const {wallet, setTopupStatus} = useAuth()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('status') || 'All'
  const [q, setQ] = useState('')
  const all = wallet.tx.filter(t => t.type === 'Add Money')
  const rows = all.filter(
    t => (tab === 'All' || t.status === tab) && match(q, [t.who], [t.ref, t.id]),
  )
  return (
    <div>
      <PageHead
        icon="card"
        title="Payment approval"
        sub="Wallet top-ups. QR payments are credited at once; verify the UPI reference against your bank statement."
      />
      <Tabs
        value={tab}
        onChange={t => setSp(t === 'All' ? {} : {status: t})}
        tabs={['All', 'Pending', 'Approved', 'Rejected'].map(t => [
          t,
          t,
          t === 'All' ? all.length : all.filter(x => x.status === t).length,
        ])}
      />
      <SearchBox
        className="mb-4 max-w-xl"
        value={q}
        onChange={setQ}
        placeholder="Search by buyer name or reference no..."
      />
      <Card className="rounded-2xl p-4 shadow-sm">
        <Table
          empty={all.length ? 'No payments match.' : 'No top-up requests.'}
          head={['Date', 'Buyer', 'Method', 'Reference', 'Amount', 'Status', 'Action']}
          rows={rows.map(t => [
            t.date,
            <span className="font-medium">{t.who || 'Buyer'}</span>,
            t.method,
            t.ref || '-',
            rs(t.amount),
            <Badge s={t.status} />,
            t.status === 'Pending' ? (
              <span className="flex gap-2">
                <Btn onClick={() => setTopupStatus(t.id, 'Approved')}>Approve</Btn>
                <Btn variant="s" onClick={() => setTopupStatus(t.id, 'Rejected')}>
                  Reject
                </Btn>
              </span>
            ) : (
              '-'
            ),
          ])}
        />
      </Card>
    </div>
  )
}
