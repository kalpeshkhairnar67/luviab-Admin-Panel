import {Btn, Card, Field, Stepper} from '../../components/ui'
import {Link, useSearchParams} from 'react-router-dom'
import {PayPanel} from '../payment/PayPanel'
import {clean, rules} from '../../validate'
import {competitions as fallbackComps} from '../../data'
import {getCompetitionsApi} from '../../services/competitionService'
import {rs} from '../../utils/format'
import {useAuth} from '../../auth'
import {useEffect, useState} from 'react'
export function CompetitionRegister() {
  const {addReg} = useAuth()
  const [sp] = useSearchParams()
  const [comps, setComps] = useState(fallbackComps)
  const [s, setS] = useState(0)
  const [f, setF] = useState({type: 'Individual', comp: sp.get('c') || '', terms: false})
  const [er, setEr] = useState({})
  const [res, setRes] = useState(null)

  useEffect(() => {
    let active = true
    getCompetitionsApi()
      .then(data => {
        if (active && Array.isArray(data) && data.length > 0) {
          setComps(data)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const set = k => e => {
    setF({...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value})
    if (er[k]) setEr({...er, [k]: ''})
  }
  const c = comps.find(x => String(x.id) === String(f.comp))
  const v = [
    () =>
      clean({
        name: rules.name(f.name, 'Full name'),
        email: rules.email(f.email),
        phone: rules.phone(f.phone),
        inst: f.type === 'Institute' ? rules.text(f.inst, 3, 'Institute name') : '',
      }),
    () =>
      clean({
        comp: f.comp ? '' : 'Please select a competition',
        terms: f.terms ? '' : 'You must accept the terms and conditions',
      }),
  ]
  const blur = k => () => {
    const r = v[s]()
    setEr(x => ({...x, [k]: r[k] || ''}))
  }
  const next = () => {
    const r = v[s]()
    setEr(r)
    if (Object.keys(r).length) return
    setS(s + 1)
  }
  const paid = ({method, ref}) => {
    const no = 'LV-' + String(Date.now()).slice(-6)
    setRes({no, method, ref, amount: c.fee, at: new Date().toLocaleString('en-IN')})
    addReg({
      no,
      type: 'Competition',
      amount: c.fee,
      regDate: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      ref,
      name: c.name,
      applicant: f.name,
      phone: f.phone,
      email: f.email,
      date: c.date,
      status: 'Confirmed',
    })
    setS(3)
  }
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Card className="p-6">
        <h1 className="mb-4 text-xl font-semibold">Register for Competition</h1>
        <Stepper steps={['Personal Info', 'Details', 'Payment', 'Confirmation']} cur={s} />
        {s === 0 && (
          <form
            noValidate
            onSubmit={e => {
              e.preventDefault()
              next()
            }}
          >
            <div className="mb-3 flex gap-5 text-sm">
              {['Individual', 'Institute'].map(t => (
                <label key={t}>
                  <input
                    type="radio"
                    checked={f.type === t}
                    onChange={() => setF({...f, type: t})}
                  />{' '}
                  {t}
                </label>
              ))}
            </div>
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
            {f.type === 'Institute' && (
              <Field
                label="Institute name *"
                value={f.inst || ''}
                onChange={set('inst')}
                onBlur={blur('inst')}
                error={er.inst}
              />
            )}
            <div className="flex justify-end">
              <Btn type="submit">Next</Btn>
            </div>
          </form>
        )}
        {s === 1 && (
          <form
            noValidate
            onSubmit={e => {
              e.preventDefault()
              next()
            }}
          >
            <Field
              label="Competition *"
              as="select"
              value={f.comp}
              onChange={set('comp')}
              error={er.comp}
            >
              <option value="">Select competition</option>
              {comps.map(x => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </Field>
            {c && (
              <div className="mb-3 rounded-lg bg-pink-50 p-3 text-sm">
                {c.formattedDate || c.date || c.eventDate}, {c.eventTime || c.time || 'TBD'} - {c.venue}
                <br />
                Registration fee: <b>{rs(c.fee)}</b>
              </div>
            )}
            <label className="text-sm">
              <input type="checkbox" checked={f.terms} onChange={set('terms')} /> I agree to the{' '}
              <Link to="/page/terms" target="_blank" className="text-primary underline">
                Terms and Conditions
              </Link>
            </label>
            {er.terms && <div className="mt-1 text-xs text-red-600">{er.terms}</div>}
            <div className="mt-4 flex justify-between">
              <Btn type="button" variant="s" onClick={() => setS(0)}>
                Back
              </Btn>
              <Btn type="submit">Proceed to Payment</Btn>
            </div>
          </form>
        )}
        {s === 2 && (
          <div>
            <div className="mb-4 rounded-lg bg-pink-50 p-3 text-sm">
              <b>{c.name}</b>
              <br />
              Amount due: <b>{rs(c.fee)}</b>
            </div>
            <PayPanel amount={c.fee} note={`${c.name} fee`} onPaid={paid} />
            <div className="mt-4">
              <Btn type="button" variant="s" onClick={() => setS(1)}>
                Back
              </Btn>
            </div>
          </div>
        )}
        {s === 3 && res && (
          <div className="text-center">
            <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
              &#10003;
            </div>
            <div className="text-xl font-semibold text-accent">Payment successful</div>
            <div className="mx-auto mt-4 max-w-sm rounded-lg border p-4 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Registration no</span>
                <b>{res.no}</b>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Competition</span>
                <b>{c.name}</b>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Amount paid</span>
                <b>{rs(res.amount)}</b>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <b>{res.method}</b>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">UPI ref</span>
                <b>{res.ref}</b>
              </div>
            </div>
            <p className="mt-4 text-sm text-gray-600">
              A confirmation email will be sent to <b>{f.email}</b>.
            </p>
            <details className="mx-auto mt-3 max-w-sm text-left text-xs text-gray-600">
              <summary className="cursor-pointer text-primary">Preview confirmation email</summary>
              <div className="mt-2 rounded-lg bg-gray-50 p-3">
                <b>Subject: Payment successful - Registration {res.no}</b>
                <p className="mt-2">Hi {f.name},</p>
                <p className="mt-1">
                  We have received your payment of {rs(res.amount)} via {res.method} (ref {res.ref}
                  ). You are registered for {c.name} on {c.date} at {c.venue}.
                </p>
                <p className="mt-1">Registration number: {res.no}</p>
                <p className="mt-1">- Team Laviab.ae</p>
              </div>
            </details>
            <div className="mt-5 flex justify-center gap-2">
              <Btn to="/account/registrations">My registrations</Btn>
              <Btn variant="s" to="/competitions">
                More competitions
              </Btn>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
