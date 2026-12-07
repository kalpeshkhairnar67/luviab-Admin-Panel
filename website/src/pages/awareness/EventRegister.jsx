import {Btn, Card, Field} from '../../components/ui'
import {Link, useSearchParams} from 'react-router-dom'
import {clean, rules} from '../../validate'
import {events} from '../../data'
import {useAuth} from '../../auth'
import {useState} from 'react'
export function EventRegister() {
  const {addReg} = useAuth()
  const [sp] = useSearchParams()
  const [f, setF] = useState({e: sp.get('e') || '', role: 'Participant', count: '1'})
  const [er, setEr] = useState({})
  const [done, setDone] = useState('')
  const set = k => x => {
    setF({...f, [k]: x.target.type === 'checkbox' ? x.target.checked : x.target.value})
    if (er[k]) setEr({...er, [k]: ''})
  }
  const ev = events.find(x => x.id == f.e)
  const check = () =>
    clean({
      e: f.e ? '' : 'Please select an event',
      name: rules.name(f.name, 'Full name'),
      email: rules.email(f.email),
      phone: rules.phone(f.phone),
      count: rules.num(f.count, 1, 20, 'Number of people'),
      terms: f.terms ? '' : 'Please accept the terms and conditions',
    })
  const blur = k => () => setEr(x => ({...x, [k]: check()[k] || ''}))
  const submit = e => {
    e.preventDefault()
    const r = check()
    setEr(r)
    if (Object.keys(r).length) return
    const n = 'AW-' + String(Date.now()).slice(-6)
    setDone(n)
    addReg({
      no: n,
      type: 'Event',
      regDate: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      name: ev.name,
      applicant: f.name,
      phone: f.phone,
      email: f.email,
      date: ev.date,
      status: 'Registered',
    })
  }
  if (done)
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <Card className="p-8 text-center">
          <div className="text-2xl font-semibold text-accent">Registration successful</div>
          <p className="mt-3 text-sm">
            Registration no: <b>{done}</b>
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {ev.name} - {ev.date}, {ev.place}. A confirmation will be sent to {f.email}.
          </p>
          <Btn to="/awareness" className="mt-5">
            Back to events
          </Btn>
        </Card>
      </div>
    )
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Card className="p-6">
        <h1 className="mb-4 text-2xl font-semibold">Register for Event</h1>
        <form noValidate onSubmit={submit}>
          <Field label="Event *" as="select" value={f.e} onChange={set('e')} error={er.e}>
            <option value="">Select event</option>
            {events.map(x => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </Field>
          {ev && (
            <div className="mb-3 rounded-lg bg-pink-50 p-3 text-sm">
              {ev.date} - {ev.place}. Free to join.
            </div>
          )}
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field
              label="Full name *"
              value={f.name || ''}
              onChange={set('name')}
              onBlur={blur('name')}
              error={er.name}
            />
            <Field
              label="Email *"
              type="email"
              value={f.email || ''}
              onChange={set('email')}
              onBlur={blur('email')}
              error={er.email}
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
            <Field label="Joining as" as="select" value={f.role} onChange={set('role')}>
              <option>Participant</option>
              <option>Volunteer</option>
              <option>Organization</option>
            </Field>
          </div>
          <Field
            label="Number of people *"
            type="number"
            min="1"
            max="20"
            value={f.count}
            onChange={set('count')}
            onBlur={blur('count')}
            error={er.count}
          />
          <label className="block text-sm">
            <input type="checkbox" checked={!!f.terms} onChange={set('terms')} /> I agree to the{' '}
            <Link to="/page/terms" target="_blank" className="text-primary underline">
              Terms and Conditions
            </Link>
          </label>
          {er.terms && <div className="mt-1 text-xs text-red-600">{er.terms}</div>}
          <Btn className="mt-4 w-full py-3" type="submit">
            Register
          </Btn>
        </form>
      </Card>
    </div>
  )
}
