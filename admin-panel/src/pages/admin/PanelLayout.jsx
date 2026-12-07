import {PanelShell} from '../../components/panel/PanelShell'
import {useAuth} from '../../auth'
const adminLinks = [
  ['/admin', 'Dashboard', 'dashboard'],
  ['/admin/products', 'Products', 'box'],
  ['/admin/orders', 'Orders', 'cart'],
  ['/admin/competitions', 'Competitions', 'trophy'],
  ['/admin/payments', 'Payment approval', 'card'],
  ['/admin/reviews', 'Reviews', 'star'],
  ['/admin/registrations', 'Registrations', 'clipboard'],
  ['/admin/business-approvals', 'Business approvals', 'users'],
]

const superLinks = [
  ['-', 'Super admin'],
  ['/super-admin', 'System overview', 'shield'],
  ['/super-admin/accounts', 'Admin accounts', 'users'],
  ['/super-admin/settings', 'Settings', 'cog'],
  ['/super-admin/audit', 'Activity log', 'history'],
  ['/super-admin/billing', 'Billing & invoices', 'receipt'],
  ['-', 'Store management'],
  ['/admin', 'Store dashboard', 'dashboard'],
  ...adminLinks.slice(1),
]

export function PanelLayout() {
  const {user} = useAuth()
  const sup = user.role === 'super'
  return (
    <PanelShell title={sup ? 'Super admin' : 'Admin panel'} links={sup ? superLinks : adminLinks} />
  )
}
