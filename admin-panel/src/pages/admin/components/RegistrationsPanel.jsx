import {BuyerTable, CompRegTable} from './tables'
import {Chip} from './Chip'
import {useState} from 'react'
// Registrations: competition registrations and new buyer sign-ups
export function RegistrationsPanel({regs, buyers, orders}) {
  const [f, setF] = useState('comp')
  return (
    <div>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <Chip
          on={f === 'comp'}
          l="Competition & event registrations"
          v={regs.length}
          sub={`${regs.filter(r => r.status === 'Pending').length} pending`}
          onClick={() => setF('comp')}
        />
        <Chip
          on={f === 'buyers'}
          l="New buyer registrations"
          v={buyers.length}
          sub="Buyers who signed up"
          onClick={() => setF('buyers')}
        />
      </div>
      {f === 'comp' ? <CompRegTable list={regs} /> : <BuyerTable list={buyers} orders={orders} />}
    </div>
  )
}
