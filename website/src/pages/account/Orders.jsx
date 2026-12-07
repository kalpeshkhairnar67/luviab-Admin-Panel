import {Badge, Btn, Card, Field, Img} from '../../components/ui'
import {InvoiceModal} from '../../components/Invoice'
import {Link} from 'react-router-dom'
import {Track} from './Track'
import {products} from '../../data'
import {rs} from '../../utils/format'
import {useAuth} from '../../auth'
import {useState} from 'react'
export function Orders() {
  const {orders: allOrders, cancelOrder, setOrderStatus, user} = useAuth()
  const orders = allOrders.filter(o => o.email === user.email)
  const [inv, setInv] = useState(null)
  const [open, setOpen] = useState('')
  const [r, setR] = useState('Ordered by mistake')
  const [fb, setFb] = useState('')
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">My Orders &amp; Tracking</h1>
      {!orders.length ? (
        <Card className="p-8 text-center text-gray-500">
          No orders yet.{' '}
          <Link to="/products" className="text-primary">
            Shop now
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map(o => (
            <Card key={o.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-semibold">{o.id}</div>
                  <div className="text-xs text-gray-500">{o.date}</div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge s={o.status} />
                  <button
                    type="button"
                    onClick={() => setInv(o)}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    View invoice
                  </button>
                  <span className="font-semibold">{rs(o.total)}</span>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-4">
                {o.items.map(i => {
                  const p = products.find(x => x.id === i.id)
                  return (
                    p && (
                      <div key={i.id} className="flex items-center gap-2 text-sm">
                        <Img src={p.img} alt={p.name} className="h-12 w-12" />
                        {p.name}
                        {i.size && <span className="text-gray-500"> ({i.size})</span>} x {i.q}
                        {o.status === 'Delivered' && (
                          <Link
                            to={`/products/${i.id}?review=1`}
                            className="ml-2 text-xs text-primary underline"
                          >
                            Write a review
                          </Link>
                        )}
                      </div>
                    )
                  )
                })}
              </div>
              {o.status === 'Cancelled' ? (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  Cancelled. Reason: {o.cancelReason}
                  {o.cancelFeedback ? ` - ${o.cancelFeedback}` : ''}
                </p>
              ) : (
                <Track status={o.status} />
              )}
              {o.status === 'Pending' &&
                (open === o.id ? (
                  <div className="mt-4 rounded-lg border p-3">
                    <Field
                      label="Reason for cancellation"
                      as="select"
                      value={r}
                      onChange={e => setR(e.target.value)}
                    >
                      <option>Ordered by mistake</option>
                      <option>Found a better price</option>
                      <option>Delivery is taking too long</option>
                      <option>Other</option>
                    </Field>
                    <Field
                      label="Feedback (optional)"
                      as="textarea"
                      rows={2}
                      value={fb}
                      onChange={e => setFb(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Btn
                        onClick={() => {
                          cancelOrder(o.id, r, fb)
                          setOpen('')
                          setFb('')
                        }}
                      >
                        Confirm cancel
                      </Btn>
                      <Btn variant="s" onClick={() => setOpen('')}>
                        Keep order
                      </Btn>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setOpen(o.id)} className="mt-4 text-sm text-red-600">
                    Cancel order
                  </button>
                ))}
              {!['Delivered', 'Cancelled'].includes(o.status) && (
                <button
                  onClick={() => setOrderStatus(o.id, 'Delivered')}
                  className="ml-4 mt-4 text-sm text-gray-500 underline"
                >
                  Mark as delivered (demo)
                </button>
              )}
            </Card>
          ))}
        </div>
      )}
      {inv && <InvoiceModal order={inv} mode="buyer" onClose={() => setInv(null)} />}
    </div>
  )
}
