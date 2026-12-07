import {Badge, Btn, Card, Field, Stat, Table} from '../../components/ui'
import {Link} from 'react-router-dom'
import {clean, rules} from '../../validate'
import {rs} from '../../utils/format'
import {useAuth} from '../../auth'
import {useState} from 'react'
export function Profile() {
  const {user, orders: allOrders, regs, profile, saveProfile, wallet} = useAuth()
  const orders = allOrders.filter(o => o.email === user.email)
  const [f, setF] = useState({
    name: user.name,
    phone: '',
    biz: '',
    type: 'Salon',
    address: '',
    ...profile,
  })
  const [er, setEr] = useState({})
  const set = k => e => {
    setF({...f, [k]: e.target.value})
    if (er[k]) setEr({...er, [k]: ''})
  }
  const check = () =>
    clean({
      name: rules.name(f.name, 'Full name'),
      phone: rules.phone(f.phone),
      biz: rules.text(f.biz, 2, 'Business name'),
      address: rules.text(f.address, 10, 'Address'),
    })
  const blur = k => () => setEr(x => ({...x, [k]: check()[k] || ''}))
  const save = e => {
    e.preventDefault()
    const r = check()
    setEr(r)
    if (Object.keys(r).length) return
    saveProfile(f)
  }
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">My Profile</h1>
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <Stat label="Total Orders" value={orders.length} />
        <Stat label="Wallet Balance" value={'\u20b9' + wallet.balance.toLocaleString('en-IN')} />
        <Stat label="Competitions & Events" value={regs.length} />
      </div>
      <Card className="mb-5 p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="font-semibold">Business details</div>
          <span className="text-xs text-gray-500">
            Verification: <Badge s="Approved" />
          </span>
        </div>
        <form noValidate onSubmit={save}>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field
              label="Full name *"
              value={f.name}
              onChange={set('name')}
              onBlur={blur('name')}
              error={er.name}
            />
            <Field label="Email" value={user.email} disabled />
            <Field
              label="Mobile number *"
              placeholder="98765 43210"
              inputMode="tel"
              maxLength={14}
              value={f.phone}
              onChange={set('phone')}
              onBlur={blur('phone')}
              error={er.phone}
            />
            <Field
              label="Business name *"
              value={f.biz}
              onChange={set('biz')}
              onBlur={blur('biz')}
              error={er.biz}
            />
            <Field label="Business type" as="select" value={f.type} onChange={set('type')}>
              <option>Salon</option>
              <option>Retailer</option>
              <option>Distributor</option>
            </Field>
          </div>
          <Field
            label="Address *"
            as="textarea"
            rows={2}
            value={f.address}
            onChange={set('address')}
            onBlur={blur('address')}
            error={er.address}
          />
          <Btn type="submit">Save changes</Btn>
        </form>
      </Card>
      <Card className="p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="font-semibold">Recent orders</div>
          <Link to="/account/orders" className="text-sm text-primary">
            View all
          </Link>
        </div>
        <Table
          head={['Order ID', 'Date', 'Status', 'Total']}
          rows={orders.slice(0, 3).map(o => [o.id, o.date, <Badge s={o.status} />, rs(o.total)])}
        />
      </Card>
    </div>
  )
}
