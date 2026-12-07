import {A} from '../assets'
import {Badge, Btn} from './ui'
import {Icon} from './admin'
import {invoiceOf, money} from '../billing'
import {useAuth} from '../auth'
import {useEffect} from 'react'
const Row = ({l, v, b, c = ''}) => (
  <div className={`flex justify-between gap-6 ${b ? 'font-bold' : ''} ${c}`}>
    <span className={b ? '' : 'text-gray-600'}>{l}</span>
    <span>{v}</span>
  </div>
)
// Tax invoice for one order. mode="buyer": the buyer's own bill. mode="admin": same bill + payment, GST and refund details.
// "Download PDF / Print" opens the browser print dialog (choose "Save as PDF").
export function InvoiceModal({order, onClose, mode = 'buyer'}) {
  const {settings} = useAuth()
  const inv = invoiceOf(order, settings.gst)
  const admin = mode === 'admin'
  const cancelled = order.status === 'Cancelled',
    paid = order.paid !== false
  const payStatus = cancelled && paid ? 'Refunded' : paid ? 'Paid' : 'Unpaid'
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [])
  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={e => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Invoice ${inv.no}`}
        className="my-6 w-full max-w-3xl rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
          <div className="text-sm font-semibold text-[#2a1245]">Invoice {inv.no}</div>
          <div className="flex items-center gap-2">
            <Btn type="button" onClick={() => window.print()}>
              Download PDF / Print
            </Btn>
            <button
              type="button"
              aria-label="Close invoice"
              onClick={onClose}
              className="rounded-full p-2 text-gray-400 hover:bg-gray-100"
            >
              <Icon n="x" />
            </button>
          </div>
        </div>
        <div id="invoice-print" className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-primary pb-5">
            <div>
              <div className="flex items-center gap-3">
                <img src={A.emblem} alt="" className="h-14 w-auto" />
                <span className="font-serif text-3xl font-semibold text-[#2a1245]">
                  Laviab<span className="text-secondary">.ae</span>
                </span>
              </div>
              <div className="mt-2 text-xs leading-relaxed text-gray-600">
                <div className="font-semibold text-gray-800">{settings.legal || 'Laviab.ae'}</div>
                <div>{settings.saddr}</div>
                <div>
                  GSTIN: <b>{settings.gstin || '-'}</b>
                </div>
              </div>
            </div>
            <div className="text-right text-sm">
              <h2 className="text-2xl font-bold text-primary">Tax invoice</h2>
              <div className="mt-1 font-semibold">Invoice no: {inv.no}</div>
              <div className="text-gray-500">Order: {order.id}</div>
              <div className="text-gray-500">Date: {order.date}</div>
              <div className="mt-1">
                <Badge s={order.status} />
              </div>
            </div>
          </div>
          <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <div className="text-xs font-semibold text-gray-500">Billed to</div>
              <div className="mt-1 font-semibold">{order.customer || 'Customer'}</div>
              {order.address && <div className="text-gray-600">{order.address}</div>}
              {order.phone && <div className="text-gray-600">Mobile: {order.phone}</div>}
              {order.email && <div className="text-gray-600">{order.email}</div>}
            </div>
            <div className="sm:text-right">
              <div className="text-xs font-semibold text-gray-500">Payment</div>
              <div className="mt-1">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${payStatus === 'Paid' ? 'bg-green-100 text-green-700' : payStatus === 'Refunded' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}
                >
                  {payStatus}
                </span>
              </div>
              <div className="mt-1 text-gray-600">Method: {order.method || 'Wallet'}</div>
              {order.ref && <div className="text-gray-600">Transaction ID: {order.ref}</div>}
            </div>
          </div>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-pink-50 text-xs text-gray-600">
                <tr>
                  <th className="px-3 py-2 font-semibold">Product</th>
                  <th className="px-3 py-2 font-semibold">Size</th>
                  <th className="px-3 py-2 text-right font-semibold">Qty</th>
                  <th className="px-3 py-2 text-right font-semibold">Price</th>
                  <th className="px-3 py-2 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {inv.lines.map((l, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="px-3 py-2.5 font-medium">{l.name}</td>
                    <td className="px-3 py-2.5 text-gray-600">
                      {l.size && l.size !== 'Standard' ? l.size : '-'}
                    </td>
                    <td className="px-3 py-2.5 text-right">{l.q}</td>
                    <td className="px-3 py-2.5 text-right">{money(l.rate)}</td>
                    <td className="px-3 py-2.5 text-right">{money(l.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ml-auto mt-4 w-full max-w-sm space-y-1.5 text-sm">
            <Row l="Product total" v={money(inv.sub)} />
            {inv.discount > 0 && (
              <Row l="Discount" v={'- ' + money(inv.discount)} c="text-green-700" />
            )}
            <Row l="Taxable amount" v={money(inv.taxable)} />
            <Row l={`CGST (${inv.gst / 2}%)`} v={money(inv.cgst)} />
            <Row l={`SGST (${inv.gst / 2}%)`} v={money(inv.sgst)} />
            <Row l={`Total GST (${inv.gst}%)`} v={money(inv.gstAmt)} />
            {inv.shipping > 0 && <Row l="Delivery charges" v={money(inv.shipping)} />}
            <div className="border-t-2 border-primary pt-2 text-base">
              <Row l="Final total" v={<span className="text-primary">{money(inv.total)}</span>} b />
            </div>
          </div>
          <p className="mt-4 rounded-lg bg-gray-50 p-3 text-xs leading-relaxed text-gray-600">
            <b>How GST is calculated:</b> GST = taxable amount &times; {inv.gst}%. Example:{' '}
            {money(inv.taxable)} &times; {inv.gst}% = {money(inv.gstAmt)}. For a sale within the
            same state the GST is split equally into CGST and SGST. Final total = taxable amount +
            GST{inv.shipping > 0 ? ' + delivery' : ''}.
          </p>
          {admin && (
            <div className="mt-4 rounded-xl border border-primary/30 bg-pink-50/50 p-4 text-sm">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-primary">
                Admin details
              </div>
              <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
                <Row l="Payment status" v={payStatus} />
                <Row l="Transaction ID" v={order.ref || '-'} />
                <Row l="Supplier GSTIN" v={settings.gstin || '-'} />
                <Row l="Taxable amount" v={money(inv.taxable)} />
                <Row l="CGST + SGST" v={`${money(inv.cgst)} + ${money(inv.sgst)}`} />
                <Row l="Order status" v={order.status} />
              </div>
              {cancelled && (
                <div className="mt-3 rounded-lg bg-white p-3 text-xs text-gray-700">
                  <div className="font-semibold text-red-600">
                    Cancellation, refund and credit note
                  </div>
                  <div className="mt-1">
                    Reason: {order.cancelReason || '-'}
                    {order.cancelFeedback ? ` (${order.cancelFeedback})` : ''}
                  </div>
                  <div>
                    Refund: {money(inv.total)}{' '}
                    {paid ? 'returned to the buyer wallet' : 'not applicable (unpaid)'}
                  </div>
                  <div>
                    Credit note no: CN-{inv.no.replace('INV-', '')} for {money(inv.total)}
                  </div>
                </div>
              )}
            </div>
          )}
          <p className="mt-6 border-t pt-4 text-center text-xs text-gray-500">
            This is a computer generated invoice. Thank you for shopping with Laviab.ae &middot;
            info@laviab.ae
          </p>
        </div>
      </div>
    </div>
  )
}
