import {Badge, Card, Table} from '../../components/ui'
import {useAuth} from '../../auth'
export function Registrations() {
  const {regs} = useAuth()
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Competitions &amp; Events</h1>
      <Card className="p-4">
        <Table
          head={['Reg. no', 'Type', 'Name', 'Date', 'Status']}
          rows={regs.map(r => [r.no, r.type, r.name, r.date, <Badge s={r.status} />])}
        />
      </Card>
    </div>
  )
}
