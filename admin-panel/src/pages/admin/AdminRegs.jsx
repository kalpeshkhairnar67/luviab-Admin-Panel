import {Badge, Card} from '../../components/ui'
import {BuyerTable} from './components/tables'
import {PageHead, SearchBox, ATable as Table, Tabs, match} from '../../components/admin'
import {money, regAmount} from '../../billing'
import {useAuth} from '../../auth'
import {useSearchParams} from 'react-router-dom'
import {useState} from 'react'
export function AdminRegs() {
  const {regs, setRegStatus, buyers, orders} = useAuth()
  const [view, setView] = useState('regs')
  const [sp, setSp] = useSearchParams()
  const [q, setQ] = useState('')
  const tab = sp.get('status') || 'All'
  const st = ['Pending', 'Confirmed', 'Approved', 'Rejected']
  const list = regs.filter(
    r => (tab === 'All' || r.status === tab) && match(q, [r.applicant, r.name], [r.no, r.phone]),
  )
  const bl = buyers.filter(b => match(q, [b.name], [b.email]))
  if (view === 'buyers')
    return (
      <div>
        <PageHead
          icon="clipboard"
          title="Registrations"
          sub="Competition registrations and new buyers"
        />
        <Tabs
          value={view}
          onChange={setView}
          tabs={[
            ['regs', 'Competitions & events', regs.length],
            ['buyers', 'New buyers', buyers.length],
          ]}
        />
        <SearchBox
          className="mb-4 max-w-xl"
          value={q}
          onChange={setQ}
          placeholder="Search by buyer name or email..."
        />
        <Card className="rounded-2xl p-4 shadow-sm">
          <BuyerTable list={bl} orders={orders} />
        </Card>
      </div>
    )
  return (
    <div>
      <PageHead
        icon="clipboard"
        title="Registrations"
        sub="Competition registrations and new buyers"
      />
      <Tabs
        value={view}
        onChange={setView}
        tabs={[
          ['regs', 'Competitions & events', regs.length],
          ['buyers', 'New buyers', buyers.length],
        ]}
      />
      <Tabs
        value={tab}
        onChange={t => setSp(t === 'All' ? {} : {status: t})}
        tabs={[
          ['All', 'All', regs.length],
          ...st.map(s => [s, s, regs.filter(r => r.status === s).length]),
        ]}
      />
      <SearchBox
        className="mb-4 max-w-xl"
        value={q}
        onChange={setQ}
        placeholder="Search by name, mobile number or registration no..."
      />
      <Card className="rounded-2xl p-4 shadow-sm">
        <Table
          empty={regs.length ? 'No registrations match.' : 'No registrations yet.'}
          head={[
            'Reg. no',
            'Applicant',
            'Mobile',
            'Type',
            'Event / Competition',
            'Registered on',
            'Fee',
            'Status',
            'Update',
          ]}
          rows={list.map(r => [
            <span className="font-medium">{r.no}</span>,
            r.applicant || '-',
            r.phone || '-',
            r.type,
            r.name,
            r.regDate || r.date,
            regAmount(r) ? money(regAmount(r)) : 'Free',
            <Badge s={r.status} />,
            <select
              aria-label={`Status for ${r.no}`}
              value={st.includes(r.status) ? r.status : 'Pending'}
              onChange={e => setRegStatus(r.no, e.target.value)}
              className="rounded-lg border px-2 py-1 text-xs"
            >
              {st.map(s => (
                <option key={s}>{s}</option>
              ))}
            </select>,
          ])}
        />
      </Card>
    </div>
  )
}
