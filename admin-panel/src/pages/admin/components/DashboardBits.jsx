import {CardDetail} from '../../../components/admin'
import {InvoiceModal} from '../../../components/Invoice'
import {Link} from 'react-router-dom'
import {detailFor} from './detailFor'
import {useAuth} from '../../../auth'
import {useState} from 'react'
export const CardHead = ({title, to, link = 'View all'}) => (
  <div className="mb-3 flex items-center justify-between">
    <div className="text-base font-semibold text-[#2a1245]">{title}</div>
    {to && (
      <Link to={to} className="text-sm font-medium text-primary hover:underline">
        {link} &rarr;
      </Link>
    )}
  </div>
)

export function useDashboard() {
  const c = useAuth()
  const [sel, setSel] = useState('')
  const [inv, setInv] = useState(null)
  const toggle = k => setSel(s => (s === k ? '' : k))
  const d = sel ? detailFor(sel, {...c, sup: true, setInv}) : null
  const detail = d && (
    <CardDetail title={d.title} sub={d.sub} onClose={() => setSel('')}>
      {d.node}
    </CardDetail>
  )
  return {
    c,
    sel,
    toggle,
    detail,
    invoice: inv && <InvoiceModal mode="admin" order={inv} onClose={() => setInv(null)} />,
  }
}

export const Hint = () => (
  <p className="-mt-3 mb-5 text-center text-xs text-gray-500">
    Click a card to see its table right here.
  </p>
)
