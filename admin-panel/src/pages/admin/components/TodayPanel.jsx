import {Badge, Btn} from '../../../components/ui'
import {Chip} from './Chip'
import {ATable as Table} from '../../../components/admin'
import {invoiceOf, money, regAmount} from '../../../billing'
import {products} from '../../../data'
// Today's report: what happened today (orders, money received, registrations, new buyers)
export function TodayPanel({orders, regs, buyers, gst, onInvoice}) {
  const d = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const to = orders.filter(o => o.date === d),
    tr = regs.filter(r => (r.regDate || '') === d && r.type === 'Competition'),
    tb = buyers.filter(b => b.date === d)
  const prod = to
      .filter(o => o.status !== 'Cancelled')
      .reduce((a, o) => a + invoiceOf(o, gst).total, 0),
    comp = tr
      .filter(r => ['Confirmed', 'Approved'].includes(r.status))
      .reduce((a, r) => a + regAmount(r), 0)
  const n = st => to.filter(o => o.status === st).length
  const rows = [
    ...to.map(o => ({
      k: 'Order',
      ref: o.id,
      who: o.customer || 'Customer',
      detail: o.items
        .map(i => {
          const p = products.find(x => x.id === i.id)
          return `${p ? p.name : 'Product'} \u00d7 ${i.q}`
        })
        .join(', '),
      amt: o.status === 'Cancelled' ? '-' : money(invoiceOf(o, gst).total),
      status: o.status,
      order: o,
    })),
    ...tr.map(r => ({
      k: 'Competition',
      ref: r.no,
      who: r.applicant || '-',
      detail: r.name,
      amt: money(regAmount(r)),
      status: r.status,
    })),
    ...tb.map(b => ({
      k: 'New buyer',
      ref: '-',
      who: b.name,
      detail: b.email,
      amt: '-',
      status: 'Registered',
    })),
  ]
  const col = {
    Order: 'bg-blue-100 text-blue-700',
    Competition: 'bg-purple-100 text-purple-700',
    'New buyer': 'bg-emerald-100 text-emerald-700',
  }
  return (
    <div id="today-report">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-semibold text-[#2a1245]">Report for {d}</div>
        <Btn type="button" variant="s" className="no-print" onClick={() => window.print()}>
          Print report
        </Btn>
      </div>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Chip
          l="Orders today"
          v={to.length}
          sub={`${n('Pending')} pending, ${n('Delivered')} delivered, ${n('Cancelled')} cancelled`}
        />
        <Chip
          l="Money received today"
          v={money(prod + comp)}
          sub={`Products ${money(prod)} + competitions ${money(comp)}`}
        />
        <Chip l="Competition registrations" v={tr.length} sub={`${money(comp)} confirmed`} />
        <Chip l="New buyers" v={tb.length} sub="Signed up today" />
      </div>
      <Table
        empty="Nothing has happened today yet."
        head={['Type', 'Reference', 'Customer', 'Details', 'Amount', 'Status', '']}
        rows={rows.map(r => [
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${col[r.k]}`}>
            {r.k}
          </span>,
          <span className="font-medium">{r.ref}</span>,
          r.who,
          <span className="block max-w-[260px] text-gray-600">{r.detail}</span>,
          <b>{r.amt}</b>,
          <Badge s={r.status} />,
          r.order ? (
            <button
              type="button"
              className="no-print font-medium text-primary hover:underline"
              onClick={() => onInvoice(r.order)}
            >
              View invoice
            </button>
          ) : (
            ''
          ),
        ])}
      />
    </div>
  )
}
