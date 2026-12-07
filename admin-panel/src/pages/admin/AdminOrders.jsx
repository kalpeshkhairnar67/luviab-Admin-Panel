import {Badge, Card} from '../../components/ui'
import {InvoiceModal} from '../../components/Invoice'
import {ORDER_STATUS, useAuth} from '../../auth'
import {
  OrderProducts,
  PageHead,
  SearchBox,
  ATable as Table,
  Tabs,
  match,
} from '../../components/admin'
import {billedTotal, money} from '../../billing'
import {products} from '../../data'
import {rs} from '../../utils/format'
import {useSearchParams} from 'react-router-dom'
import {useState} from 'react'
export function AdminOrders() {
  const {orders, setOrderStatus, user, settings} = useAuth()
  const sup = user.role === 'super'
  const [sp, setSp] = useSearchParams()
  const st = ORDER_STATUS
  const tab = st.includes(sp.get('status')) ? sp.get('status') : 'All'
  const [q, setQ] = useState('')
  const [inv, setInv] = useState(null)
  const list = orders.filter(
    o =>
      (tab === 'All' || o.status === tab) &&
      match(
        q,
        [o.customer, ...o.items.map(i => (products.find(x => x.id === i.id) || {}).name)],
        [o.id, o.phone],
      ),
  )
  return (
    <div>
      <PageHead
        icon="cart"
        title="Orders"
        sub={
          `${orders.length} orders` +
          (sup
            ? ` - billed ${rs(Math.round(billedTotal(orders, settings.gst)))} incl. GST (cancelled orders not billed)`
            : '')
        }
      />
      <Tabs
        value={tab}
        onChange={t => setSp(t === 'All' ? {} : {status: t})}
        tabs={['All', ...st].map(k => [
          k,
          k,
          orders.filter(o => k === 'All' || o.status === k).length,
        ])}
      />
      <SearchBox
        className="mb-4 max-w-xl"
        value={q}
        onChange={setQ}
        placeholder="Search by customer, product, mobile or order no..."
      />
      <Card className="rounded-2xl p-4 shadow-sm">
        <Table
          empty="No orders match."
          head={[
            'Order ID',
            'Product',
            'Customer',
            'Mobile',
            'Date',
            'Amount',
            'Status',
            'Update',
            'Invoice',
          ]}
          rows={list.map(o => [
            <span className="font-medium">{o.id}</span>,
            <OrderProducts o={o} />,
            o.customer || 'Customer',
            o.phone || '-',
            o.date,
            money(o.total),
            <Badge s={o.status} />,
            <select
              aria-label={`Status for ${o.id}`}
              value={o.status}
              onChange={e => setOrderStatus(o.id, e.target.value)}
              className="rounded-lg border px-2 py-1 text-xs"
            >
              {st.map(s => (
                <option key={s}>{s}</option>
              ))}
            </select>,
            <button
              type="button"
              className="font-medium text-primary hover:underline"
              onClick={() => setInv(o)}
            >
              View invoice
            </button>,
          ])}
        />
        <p className="mt-3 text-xs text-gray-500">
          Marking an order Delivered lets the buyer write a review for those products.
        </p>
      </Card>
      {inv && <InvoiceModal mode="admin" order={inv} onClose={() => setInv(null)} />}
    </div>
  )
}
