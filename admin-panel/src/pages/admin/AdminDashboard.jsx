import {Badge, Card} from '../../components/ui'
import {CardHead, Hint, useDashboard} from './components/DashboardBits'
import {KPI, LiveClock, OrderProducts, PageHead, ATable as Table} from '../../components/admin'
import {Link} from 'react-router-dom'
import {isLow, isOut, products} from '../../data'
import {revenueRows} from '../../billing'
import {rs} from '../../utils/format'
import {stockBadge} from './components/stockBadge'
export function AdminDashboard() {
  const {c, sel, toggle, detail, invoice} = useDashboard()
  const {orders, reviews, regs} = c
  const n = s => orders.filter(o => o.status === s).length
  const out = products.filter(isOut),
    low = products.filter(isLow)
  const pendRev = Object.values(reviews)
    .flat()
    .filter(r => r.status === 'Pending').length
  const rev = revenueRows(orders, regs, c.settings.gst).reduce((a, r) => a + r.amount, 0)
  const K = (k, icon, tone, value, label) => (
    <KPI
      key={k}
      icon={icon}
      tone={tone}
      value={value}
      label={label}
      active={sel === k}
      onClick={() => toggle(k)}
    />
  )
  return (
    <div>
      <PageHead
        icon="dashboard"
        title="Admin Dashboard"
        sub="Real-time insights and operational metrics."
        right={<LiveClock />}
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {K('revenue', 'rupee', 'green', rs(Math.round(rev)), 'Total revenue')}
        {K(
          'today',
          'trend',
          'pink',
          orders.filter(
            o =>
              o.date ===
              new Date().toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }),
          ).length,
          "Today's report",
        )}
        {K('Pending', 'hourglass', 'amber', n('Pending'), 'Pending orders')}
        {K('Delivered', 'check', 'green', n('Delivered'), 'Delivered orders')}
        {K('Cancelled', 'x', 'red', n('Cancelled'), 'Cancelled orders')}
        {K('products', 'box', 'blue', products.length, 'Products')}
        {K('out', 'alert', 'pink', out.length, 'Out of stock')}
        {K('reviews', 'star', 'purple', pendRev, 'Reviews to approve')}
        {K('regs', 'clipboard', 'blue', regs.length + c.buyers.length, 'Registrations')}
      </div>
      {detail || <Hint />}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-2xl p-5 shadow-sm">
          <CardHead title="Stock alerts" />
          {!out.length && !low.length ? (
            <p className="py-6 text-center text-sm text-gray-500">All products are well stocked.</p>
          ) : (
            <Table
              head={['Product', 'Stock', 'Status', '']}
              rows={[...out, ...low].slice(0, 8).map(p => [
                <span className="font-medium">{p.name}</span>,
                p.stock,
                <Badge s={stockBadge(p)} />,
                <Link
                  className="font-medium text-primary hover:underline"
                  to={`/admin/products/${p.id}`}
                >
                  Update
                </Link>,
              ])}
            />
          )}
        </Card>
        <Card className="rounded-2xl p-5 shadow-sm">
          <CardHead title="Recent orders" />
          <Table
            head={['Order', 'Product', 'Customer', 'Status']}
            rows={orders
              .slice(0, 5)
              .map(o => [
                <span className="font-medium">{o.id}</span>,
                <OrderProducts o={o} />,
                o.customer || 'Customer',
                <Badge s={o.status} />,
              ])}
          />
        </Card>
      </div>
      {invoice}
    </div>
  )
}
