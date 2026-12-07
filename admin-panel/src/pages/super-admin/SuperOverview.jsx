import {Card} from '../../components/ui'
import {CardHead, Hint, useDashboard} from '../admin/components/DashboardBits'
import {Icon, KPI, LiveClock, PageHead} from '../../components/admin'
import {Link} from 'react-router-dom'
import {ORDER_STATUS} from '../../auth'
import {billedTotal, revenueRows} from '../../billing'
import {isOut, products} from '../../data'
import {rs} from '../../utils/format'
export function SuperOverview() {
  const {c, sel, toggle, detail, invoice} = useDashboard()
  const {orders, admins, audit, wallet, settings, regs} = c
  const rev = revenueRows(orders, regs, settings.gst).reduce((a, r) => a + r.amount, 0)
  const n = s => orders.filter(o => o.status === s).length
  const by = ORDER_STATUS.map(s => [s, n(s)])
  const max = Math.max(1, ...by.map(b => b[1]))
  const bar = {Pending: 'bg-amber-400', Delivered: 'bg-emerald-500', Cancelled: 'bg-red-400'}
  const quick = [
    ['/super-admin/billing', 'receipt', 'Billing & invoices'],
    ['/super-admin/accounts', 'users', 'Create admin account'],
    ['/admin/products/new', 'plus', 'Add a product'],
    ['/super-admin/settings', 'cog', 'Site settings'],
  ]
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
        icon="shield"
        title="Super Admin Dashboard"
        sub="System-wide overview, billing and activity."
        right={<LiveClock />}
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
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
        {K(
          'billing',
          'receipt',
          'blue',
          rs(Math.round(billedTotal(orders, settings.gst))),
          'Product billing',
        )}
        {K('invoices', 'receipt', 'purple', orders.length, 'Invoices')}
        {K('products', 'box', 'blue', products.length, 'Products')}
        {K('accounts', 'users', 'pink', admins.length, 'Admin accounts')}
        {K('out', 'alert', 'red', products.filter(isOut).length, 'Out of stock')}
        {K(
          'topups',
          'wallet',
          'amber',
          wallet.tx.filter(t => t.type === 'Add Money').length,
          'Wallet top-ups',
        )}
        {K('regs', 'clipboard', 'pink', regs.length + c.buyers.length, 'Registrations')}
      </div>
      {detail || <Hint />}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-2xl p-5 shadow-sm">
          <CardHead title="Orders by status" />
          <div className="space-y-3">
            {by.map(([s, k]) => (
              <button
                type="button"
                key={s}
                onClick={() => toggle(s)}
                className="group flex w-full items-center gap-3 text-sm"
              >
                <span className="w-24 text-left text-gray-600 group-hover:text-primary">{s}</span>
                <div className="h-3 flex-1 rounded-full bg-gray-100">
                  <div
                    className={`h-3 rounded-full transition-all ${bar[s]}`}
                    style={{width: `${(k / max) * 100}%`}}
                  />
                </div>
                <span className="w-6 text-right font-semibold">{k}</span>
              </button>
            ))}
          </div>
        </Card>
        <Card className="rounded-2xl p-5 shadow-sm">
          <CardHead title="Quick actions" />
          <div className="grid gap-3 sm:grid-cols-2">
            {quick.map(([to, ic, l]) => (
              <Link
                key={l}
                to={to}
                className="flex items-center gap-3 rounded-xl border border-gray-200 p-3 text-sm font-medium transition hover:border-primary hover:bg-pink-50 hover:text-primary"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-pink-100 text-primary">
                  <Icon n={ic} className="h-4 w-4" />
                </span>
                {l}
              </Link>
            ))}
          </div>
        </Card>
        <Card className="rounded-2xl p-5 shadow-sm lg:col-span-2">
          <CardHead title="Recent activity" to="/super-admin/audit" />
          {!audit.length ? (
            <p className="py-6 text-center text-sm text-gray-500">No activity yet.</p>
          ) : (
            <ul className="divide-y text-sm">
              {audit.slice(0, 6).map((a, i) => (
                <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <span>
                    <b>{a.who}</b> <span className="text-gray-600">{a.text}</span>
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(a.t).toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      {invoice}
    </div>
  )
}
