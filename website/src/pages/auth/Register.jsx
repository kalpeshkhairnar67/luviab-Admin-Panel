import {Btn, Card, Field, Stepper} from '../../components/ui'
import {Link} from 'react-router-dom'
import {clean, rules} from '../../validate'
import {
  resendBusinessCodeApi,
  startBusinessApi,
  uploadBusinessDocsApi,
  verifyBusinessApi,
} from '../../services/businessService'
import {useState} from 'react'

// backend field name -> form field name
const FIELD = {
  name: 'name',
  email: 'email',
  phone: 'phone',
  password: 'pw',
  businessName: 'biz',
  businessType: 'type',
  registrationNo: 'reg',
  country: 'country',
  city: 'city',
  address: 'address',
}

export function Register() {
  const [s, setS] = useState(0)
  const [f, setF] = useState({type: 'Salon', country: 'India'})
  const [files, setFiles] = useState({})
  const [er, setEr] = useState({})
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [token, setToken] = useState('')
  const [sent, setSent] = useState(null) // {email, phone, demoCode}
  const [code, setCode] = useState('')
  const [done, setDone] = useState(false)

  const set = k => e => {
    setF({...f, [k]: e.target.value})
    if (er[k]) setEr({...er, [k]: ''})
    setMsg('')
  }
  const pick = k => e => {
    setFiles({...files, [k]: e.target.files[0] || null})
    if (er[k]) setEr({...er, [k]: ''})
    setMsg('')
  }

  const v = [
    () =>
      clean({
        name: rules.name(f.name, 'Full name'),
        email: rules.email(f.email),
        phone: rules.phone(f.phone),
        biz: rules.text(f.biz, 2, 'Business name'),
        pw: rules.password(f.pw),
        cpw: rules.confirm(f.cpw, f.pw),
        reg: rules.regno(f.reg),
        country: rules.name(f.country, 'Country'),
        city: rules.name(f.city, 'City'),
        address: rules.text(f.address, 10, 'Address'),
      }),
    () =>
      clean({
        trade: rules.file(files.trade),
        reg: rules.file(files.reg, false),
        id: rules.file(files.id),
      }),
    () =>
      clean({
        code: /^\d{6}$/.test(code.trim()) ? '' : 'Enter the 6-digit code',
      }),
  ]
  const blur = k => () => setEr(x => ({...x, [k]: v[s]()[k] || ''}))

  // Turns a server error into field errors / a message above the buttons.
  const showError = x => {
    const fe = {}
    Object.entries(x.errors || {}).forEach(([k, m]) => {
      fe[FIELD[k] || k] = m
    })
    setEr(fe)
    setMsg(Object.keys(fe).length ? '' : x.message)
    if (!Object.keys(fe).length && /email/i.test(x.message) && s === 0) setEr({email: x.message})
  }

  const run = async job => {
    const r = v[s]()
    setEr(r)
    setMsg('')
    if (Object.keys(r).length) return
    setBusy(true)
    try {
      await job()
    } catch (x) {
      showError(x)
    } finally {
      setBusy(false)
    }
  }

  const step1 = () =>
    run(async () => {
      const r = await startBusinessApi(f)
      setToken(r.applicationToken)
      setS(1)
    })

  const step2 = () =>
    run(async () => {
      const r = await uploadBusinessDocsApi(token, files)
      setSent(r)
      setCode('')
      setS(2)
    })

  const step3 = () =>
    run(async () => {
      await verifyBusinessApi(token, code)
      setDone(true)
    })

  const resend = async () => {
    setBusy(true)
    setMsg('')
    try {
      setSent(await resendBusinessCodeApi(token))
      setCode('')
    } catch (x) {
      setMsg(x.message)
    } finally {
      setBusy(false)
    }
  }

  const fld = (label, k, p = {}) => (
    <Field
      label={label}
      value={f[k] || ''}
      onChange={set(k)}
      onBlur={blur(k)}
      error={er[k]}
      {...p}
    />
  )
  const file = (label, k) => (
    <Field label={label} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={pick(k)} error={er[k]} />
  )
  const alert = msg && (
    <p role="alert" className="mb-3 text-sm text-red-600">
      {msg}
    </p>
  )

  if (done)
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <Card className="p-6 text-center">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
            &#10003;
          </div>
          <h1 className="text-xl font-semibold">Application submitted</h1>
          <p className="mt-2 text-sm text-gray-600">
            Thank you, {f.name.trim()}. Our admin team will review your documents. Status:{' '}
            <b>Pending</b>. You can log in with <b>{f.email.trim()}</b> as soon as it is{' '}
            <b>Approved</b>.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Btn to="/">Back to home</Btn>
            <Btn variant="s" to="/login">
              Login
            </Btn>
          </div>
        </Card>
      </div>
    )

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Card className="p-6">
        <h1 className="mb-4 text-xl font-semibold">Business Registration</h1>
        <Stepper steps={['Business Details', 'Documents', 'Verification']} cur={s} />

        {s === 0 && (
          <form
            noValidate
            onSubmit={e => {
              e.preventDefault()
              step1()
            }}
          >
            <div className="grid gap-x-4 sm:grid-cols-2">
              {fld('Full name *', 'name', {autoComplete: 'name'})}
              {fld('Email *', 'email', {type: 'email', autoComplete: 'email'})}
              {fld('Mobile number *', 'phone', {
                placeholder: '98765 43210',
                inputMode: 'tel',
                maxLength: 14,
              })}
              {fld('Business name *', 'biz')}
              {fld('Password *', 'pw', {type: 'password', autoComplete: 'new-password'})}
              {fld('Confirm password *', 'cpw', {type: 'password', autoComplete: 'new-password'})}
              <Field label="Business type" as="select" value={f.type} onChange={set('type')}>
                <option>Salon</option>
                <option>Retailer</option>
                <option>Distributor</option>
              </Field>
              {fld('Business registration number *', 'reg', {placeholder: 'e.g. 27ABCDE1234F1Z5'})}
              {fld('Country *', 'country')}
              {fld('City *', 'city')}
              <div className="sm:col-span-2">
                {fld('Address *', 'address', {as: 'textarea', rows: 2})}
              </div>
            </div>
            <p className="mb-3 text-xs text-gray-500">
              Password: at least 8 characters with a letter and a number.
            </p>
            {alert}
            <div className="flex items-center justify-between">
              <span className="text-sm">
                Already registered?{' '}
                <Link to="/login" className="text-primary">
                  Login
                </Link>
              </span>
              <Btn type="submit" disabled={busy}>
                {busy ? 'Please wait...' : 'Next'}
              </Btn>
            </div>
          </form>
        )}

        {s === 1 && (
          <form
            noValidate
            onSubmit={e => {
              e.preventDefault()
              step2()
            }}
          >
            <p className="mb-3 text-sm text-gray-500">Upload PDF, JPG or PNG files, up to 5 MB each.</p>
            {file('Trade license *', 'trade')}
            {file('Business registration (optional)', 'reg')}
            {file('ID proof *', 'id')}
            {alert}
            <div className="flex justify-between">
              <Btn type="button" variant="s" onClick={() => {
                  setEr({})
                  setMsg('')
                  setS(0)
                }} disabled={busy}>
                Back
              </Btn>
              <Btn type="submit" disabled={busy}>
                {busy ? 'Uploading...' : 'Next'}
              </Btn>
            </div>
          </form>
        )}

        {s === 2 && sent && (
          <form
            noValidate
            onSubmit={e => {
              e.preventDefault()
              step3()
            }}
          >
            <p className="mb-3 text-sm text-gray-600">
              We sent a 6-digit code to {sent.email} and {sent.phone}. After this, an admin reviews your
              documents (Pending, then Approved or Rejected).
              {sent.demoCode && <span className="text-gray-400"> (Demo code: {sent.demoCode})</span>}
            </p>
            <Field
              label="Verification code *"
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              value={code}
              onChange={e => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                setEr({})
                setMsg('')
              }}
              onBlur={blur('code')}
              error={er.code}
            />
            <button
              type="button"
              onClick={resend}
              disabled={busy}
              className="mb-3 text-sm text-primary underline disabled:opacity-60"
            >
              Resend code
            </button>
            {alert}
            <div className="flex justify-between">
              <Btn type="button" variant="s" onClick={() => {
                  setEr({})
                  setMsg('')
                  setS(1)
                }} disabled={busy}>
                Back
              </Btn>
              <Btn type="submit" disabled={busy}>
                {busy ? 'Please wait...' : 'Submit for approval'}
              </Btn>
            </div>
          </form>
        )}
      </Card>
    </div>
  )
}
