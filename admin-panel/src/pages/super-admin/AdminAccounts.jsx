import {Badge, Btn, Card, Field} from '../../components/ui'
import {PageHead, SearchBox, ATable as Table, match} from '../../components/admin'
import {clean, rules} from '../../validate'
import {useAuth} from '../../auth'
import {useState} from 'react'
export function AdminAccounts() {
  const {admins, createAdmin, toggleAdmin} = useAuth()
  const [f, setF] = useState({name: '', email: '', phone: '', password: '', confirm: ''})
  const [er, setEr] = useState({})
  const [ok, setOk] = useState('')
  const [q, setQ] = useState('')
  const set = k => e => {
    setF({...f, [k]: e.target.value})
    if (er[k]) setEr({...er, [k]: ''})
    setOk('')
  }
  const submit = async e => {
    e.preventDefault()
    const r = clean({
      name: rules.name(f.name, 'Name'),
      email: rules.email(f.email),
      phone: f.phone.trim() ? rules.phone(f.phone) : '',
      password: rules.password(f.password),
      confirm: rules.confirm(f.confirm, f.password),
    })
    setEr(r)
    if (Object.keys(r).length) return
    const m = await createAdmin(f)
    if (m) {
      setEr({email: m})
      return
    }
    setOk(`Admin account created for ${f.email}`)
    setF({name: '', email: '', phone: '', password: '', confirm: ''})
  }
  const all = admins.map(a => ({
    ...a,
    fixed: a.role === 'super',
    role: a.role === 'super' ? 'Super admin' : 'Admin',
  }))
  const list = all.filter(a => match(q, [a.name, a.email], [a.phone]))
  return (
    <div>
      <PageHead
        icon="users"
        title="Admin accounts"
        sub="Create and manage who can sign in to the admin panel."
      />
      <Card className="mb-5 rounded-2xl p-5 shadow-sm">
        <div className="mb-3 text-base font-semibold text-[#2a1245]">Create admin</div>
        <form noValidate onSubmit={submit}>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label="Full name *" value={f.name} onChange={set('name')} error={er.name} />
            <Field
              label="Email *"
              type="email"
              value={f.email}
              onChange={set('email')}
              error={er.email}
            />
            <Field
              label="Mobile number"
              placeholder="98765 43210"
              inputMode="tel"
              maxLength={14}
              value={f.phone}
              onChange={set('phone')}
              error={er.phone}
            />
            <div className="hidden sm:block" />
            <Field
              label="Password *"
              type="password"
              autoComplete="new-password"
              value={f.password}
              onChange={set('password')}
              error={er.password}
            />
            <Field
              label="Confirm password *"
              type="password"
              autoComplete="new-password"
              value={f.confirm}
              onChange={set('confirm')}
              error={er.confirm}
            />
          </div>
          {ok && <p className="mb-2 text-sm text-green-700">{ok}</p>}
          <Btn type="submit">Create admin</Btn>
        </form>
      </Card>
      <SearchBox
        className="mb-4 max-w-xl"
        value={q}
        onChange={setQ}
        placeholder="Search by name or mobile number..."
      />
      <Card className="rounded-2xl p-4 shadow-sm">
        <Table
          empty="No accounts match your search."
          head={['Name', 'Email', 'Mobile', 'Role', 'Status', 'Action']}
          rows={list.map(a => [
            <span className="font-medium">{a.name}</span>,
            a.email,
            a.phone || '-',
            a.role,
            <Badge s={a.active === false ? 'Disabled' : 'Active'} />,
            a.fixed ? (
              '-'
            ) : (
              <button
                className="font-medium text-primary hover:underline"
                onClick={() => toggleAdmin(a)}
              >
                {a.active === false ? 'Enable' : 'Disable'}
              </button>
            ),
          ])}
        />
      </Card>
    </div>
  )
}
