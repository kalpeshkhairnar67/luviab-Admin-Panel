import {Btn, Card, Field} from '../../components/ui'
import {CartWrap} from './CartWrap'
import {Navigate} from 'react-router-dom'
import {PayPanel} from '../payment/PayPanel'
import {Summary} from './Summary'
import {WalletPay} from './WalletPay'
import {aed} from '../../utils/format'
import {clean, rules} from '../../validate'
import {useAuth} from '../../auth'
import {useLines} from './useLines'
import {useState} from 'react'
function CardPay({amount, onPaid}) {
  const [card, setCard] = useState({num: '', name: '', exp: '', cvv: ''})
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const set = k => e => setCard(c => ({...c, [k]: e.target.value}))
  const submit = e => {
    e.preventDefault()
    const errs = {}
    if (card.num.replace(/\s/g, '').length < 16) errs.num = 'Enter valid 16-digit card number'
    if (!card.name.trim()) errs.name = 'Enter name on card'
    if (!/^\d{2}\/\d{2}$/.test(card.exp)) errs.exp = 'Enter expiry as MM/YY'
    if (card.cvv.length < 3) errs.cvv = 'Enter valid CVV'
    setErr(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    setTimeout(() => onPaid('CD' + String(Date.now()).slice(-8)), 1500)
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Card Number *</label>
        <input
          className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
          placeholder="1234 5678 9012 3456"
          maxLength={19}
          value={card.num}
          onChange={e => setCard(c => ({...c, num: e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0,19)}))}
        />
        {err.num && <p className="mt-1 text-xs text-red-600">{err.num}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Name on Card *</label>
        <input className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400" value={card.name} onChange={set('name')} />
        {err.name && <p className="mt-1 text-xs text-red-600">{err.name}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Expiry (MM/YY) *</label>
          <input
            className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
            placeholder="MM/YY" maxLength={5}
            value={card.exp}
            onChange={e => {
              let v = e.target.value.replace(/\D/g, '')
              if (v.length > 2) v = v.slice(0,2) + '/' + v.slice(2,4)
              setCard(c => ({...c, exp: v}))
            }}
          />
          {err.exp && <p className="mt-1 text-xs text-red-600">{err.exp}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">CVV *</label>
          <input className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400" type="password" maxLength={4} value={card.cvv} onChange={set('cvv')} />
          {err.cvv && <p className="mt-1 text-xs text-red-600">{err.cvv}</p>}
        </div>
      </div>
      <Btn type="submit" disabled={busy} className="w-full py-3">
        {busy ? 'Processing...' : `Pay ${aed(amount)}`}
      </Btn>
    </form>
  )
}

export function Checkout() {
  const {user, clearCart, addOrder} = useAuth()
  const {lines, sub, vat, total, gst, blocked} = useLines()
  const [f, setF] = useState({})
  const [er, setEr] = useState({})
  const [step, setStep] = useState(0)
  const [payMethod, setPayMethod] = useState('')
  const [done, setDone] = useState(null)
  const set = k => e => {
    setF({...f, [k]: e.target.value})
    if (er[k]) setEr({...er, [k]: ''})
  }
  const check = () =>
    clean({
      name: rules.name(f.name, 'Full name'),
      phone: rules.phone(f.phone),
      city: rules.name(f.city, 'City'),
      pin: rules.pin(f.pin),
      address: rules.text(f.address, 10, 'Delivery address'),
    })
  const blur = k => () => setEr(x => ({...x, [k]: check()[k] || ''}))
  if (done)
    return (
      <CartWrap>
        <Card className="p-8 text-center">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
            &#10003;
          </div>
          <div className="text-2xl font-semibold text-accent">
            Payment successful. Order placed!
          </div>
          <p className="mt-2">
            Order no: <b>{done.id}</b>
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Paid {aed(done.total)} via {done.method}. Status: Pending.
          </p>
          <p className="mt-3 text-sm text-gray-600">
            A confirmation email will be sent to <b>{user.email}</b>.
          </p>
          <details className="mx-auto mt-3 max-w-sm text-left text-xs text-gray-600">
            <summary className="cursor-pointer text-primary">Preview confirmation email</summary>
            <div className="mt-2 rounded-lg bg-gray-50 p-3">
              <b>Subject: Order {done.id} confirmed</b>
              <p className="mt-2">Hi {f.name},</p>
              <p className="mt-1">
                Thank you for your order. We received your payment of {aed(done.total)} from your
                Laviab wallet (ref {done.ref}). Your order is being processed and we will email you
                when it ships.
              </p>
              <ul className="mt-2 list-disc pl-4">
                {done.items.map(i => (
                  <li key={i.key}>
                    {i.name} ({i.size}) x {i.q}
                  </li>
                ))}
              </ul>
              <p className="mt-2">
                Delivering to: {f.address}, {f.city} - {f.pin}
              </p>
            </div>
          </details>
          <div className="mt-5 flex justify-center gap-2">
            <Btn to="/account/orders">Track order</Btn>
            <Btn variant="s" to="/products">
              Continue shopping
            </Btn>
          </div>
        </Card>
      </CartWrap>
    )
  if (!user) return <Navigate to="/login" />
  if (!lines.length || blocked) return <Navigate to="/cart" />
  const next = e => {
    e.preventDefault()
    const r = check()
    setEr(r)
    if (Object.keys(r).length) return
    setStep(1)
  }
  const paid = (method, ref) => {
    const id = 'LV-' + String(Date.now()).slice(-6)
    const gt = Number(total.toFixed(2))
    const r = ref || 'WL' + String(Date.now()).slice(-8)
    addOrder({
      id,
      customer: f.name,
      phone: f.phone,
      email: user.email,
      address: `${f.address}, ${f.city} - ${f.pin}`,
      date: new Date().toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'}),
      status: 'Pending',
      gst,
      paid: true,
      method,
      ref: r,
      total: gt,
      items: lines.map(l => ({id: l.id, q: l.q, size: l.size, price: l.price})),
    })
    setDone({
      id, method, ref: r, total: gt,
      items: lines.map(l => ({key: `${l.id}-${l.size}`, name: l.name, size: l.size, q: l.q})),
    })
    clearCart()
  }
  return (
    <CartWrap>
      <h1 className="mb-5 text-3xl font-bold">Checkout</h1>
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <Card className="p-5">
          {step === 0 ? (
            <form noValidate onSubmit={next}>
              <h2 className="mb-3 font-semibold">1. Delivery details</h2>
              <div className="grid gap-x-4 sm:grid-cols-2">
                <Field
                  label="Full name *"
                  value={f.name || ''}
                  onChange={set('name')}
                  onBlur={blur('name')}
                  error={er.name}
                />
                <Field
                  label="Mobile number *"
                  placeholder="98765 43210"
                  inputMode="tel"
                  maxLength={14}
                  value={f.phone || ''}
                  onChange={set('phone')}
                  onBlur={blur('phone')}
                  error={er.phone}
                />
                <Field
                  label="City *"
                  value={f.city || ''}
                  onChange={set('city')}
                  onBlur={blur('city')}
                  error={er.city}
                />
                <Field
                  label="Pincode *"
                  inputMode="numeric"
                  maxLength={6}
                  value={f.pin || ''}
                  onChange={e => {
                    setF({...f, pin: e.target.value.replace(/\D/g, '')})
                    if (er.pin) setEr({...er, pin: ''})
                  }}
                  onBlur={blur('pin')}
                  error={er.pin}
                />
              </div>
              <Field
                label="Delivery address *"
                as="textarea"
                rows={3}
                value={f.address || ''}
                onChange={set('address')}
                onBlur={blur('address')}
                error={er.address}
              />
              <Btn type="submit" className="w-full py-3">
                Continue to payment
              </Btn>
            </form>
          ) : (
            <div>
              <h2 className="mb-1 font-semibold">2. Payment</h2>
              <div className="mb-4 rounded-lg bg-pink-50 p-3 text-sm">
                Delivering to <b>{f.name}</b>, {f.address}, {f.city} - {f.pin}
                <br />
                Amount payable: <b>{aed(total)}</b>
              </div>

              {/* Payment method selector */}
              {!payMethod && (
                <div className="grid gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setPayMethod('upi')}
                    className="rounded-xl border-2 border-gray-200 p-4 text-left hover:border-pink-400 transition"
                  >
                    <div className="font-semibold text-gray-800">📱 UPI</div>
                    <div className="text-xs text-gray-500 mt-1">GPay, PhonePe, Paytm, any UPI app</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayMethod('card')}
                    className="rounded-xl border-2 border-gray-200 p-4 text-left hover:border-pink-400 transition"
                  >
                    <div className="font-semibold text-gray-800">💳 Credit / Debit Card</div>
                    <div className="text-xs text-gray-500 mt-1">Visa, Mastercard, RuPay</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayMethod('wallet')}
                    className="rounded-xl border-2 border-gray-200 p-4 text-left hover:border-pink-400 transition"
                  >
                    <div className="font-semibold text-gray-800">👛 Wallet</div>
                    <div className="text-xs text-gray-500 mt-1">Balance: {aed(wallet.balance)}</div>
                  </button>
                </div>
              )}

              {/* UPI */}
              {payMethod === 'upi' && (
                <div>
                  <button type="button" onClick={() => setPayMethod('')} className="mb-3 text-xs text-primary underline">← Change method</button>
                  <PayPanel
                    amount={Number(total.toFixed(2))}
                    note={`Laviab order by ${f.name}`}
                    onPaid={({ref}) => paid('UPI', ref)}
                  />
                </div>
              )}

              {/* Card */}
              {payMethod === 'card' && (
                <div>
                  <button type="button" onClick={() => setPayMethod('')} className="mb-3 text-xs text-primary underline">← Change method</button>
                  <CardPay amount={Number(total.toFixed(2))} onPaid={(ref) => paid('Card', ref)} />
                </div>
              )}

              {/* Wallet */}
              {payMethod === 'wallet' && (
                <div>
                  <button type="button" onClick={() => setPayMethod('')} className="mb-3 text-xs text-primary underline">← Change method</button>
                  <WalletPay amount={Number(total.toFixed(2))} onPay={() => {
                    const ref = 'WL' + String(Date.now()).slice(-8)
                    paid('Wallet', ref)
                  }} />
                </div>
              )}

              <div className="mt-4">
                <Btn type="button" variant="s" onClick={() => { setStep(0); setPayMethod('') }}>
                  Back
                </Btn>
              </div>
            </div>
          )}
        </Card>
        <Card className="h-fit p-4">
          <h2 className="mb-3 text-lg font-semibold">Summary</h2>
          <ul className="mb-3 space-y-1 text-sm text-gray-600">
            {lines.map(l => (
              <li key={`${l.id}-${l.size}`}>
                {l.name} ({l.size}) x {l.q}
              </li>
            ))}
          </ul>
          <Summary sub={sub} vat={vat} total={total} gst={gst} />
        </Card>
      </div>
    </CartWrap>
  )
}
