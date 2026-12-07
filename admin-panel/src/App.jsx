import {AdminAccounts} from './pages/super-admin/AdminAccounts'
import {AdminBusinessApprovals} from './pages/admin/AdminBusinessApprovals'
import {AdminCompetitions} from './pages/admin/AdminCompetitions'
import {AdminDashboard} from './pages/admin/AdminDashboard'
import {CompetitionForm} from './pages/admin/CompetitionForm'
import {AdminOrders} from './pages/admin/AdminOrders'
import {AdminPayments} from './pages/admin/AdminPayments'
import {AdminProducts} from './pages/admin/AdminProducts'
import {AdminRegs} from './pages/admin/AdminRegs'
import {AdminReviews} from './pages/admin/AdminReviews'
import {AuditLog} from './pages/super-admin/AuditLog'
import {BillingPage} from './pages/super-admin/BillingPage'
import {Login} from './pages/auth/Login'
import {Navigate, Route, Routes} from 'react-router-dom'
import {PanelLayout} from './pages/admin/PanelLayout'
import {ProductForm} from './pages/admin/ProductForm'
import {SiteSettings} from './pages/super-admin/SiteSettings'
import {SuperOverview} from './pages/super-admin/SuperOverview'
import {useAuth} from './auth'
const Guard = ({roles, children}) => {
  const {user} = useAuth()
  return !user || !roles.includes(user.role) ? <Navigate to="/login" /> : children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <Guard roles={['admin', 'super']}>
            <PanelLayout />
          </Guard>
        }
      >
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/competitions" element={<AdminCompetitions />} />
        <Route path="/admin/competitions/new" element={<CompetitionForm />} />
        <Route path="/admin/competitions/:id" element={<CompetitionForm />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/admin/products/new" element={<ProductForm />} />
        <Route path="/admin/products/:id" element={<ProductForm />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/payments" element={<AdminPayments />} />
        <Route path="/admin/reviews" element={<AdminReviews />} />
        <Route path="/admin/registrations" element={<AdminRegs />} />
        <Route path="/admin/business-approvals" element={<AdminBusinessApprovals />} />
        <Route
          path="/super-admin"
          element={
            <Guard roles={['super']}>
              <SuperOverview />
            </Guard>
          }
        />
        <Route
          path="/super-admin/billing"
          element={
            <Guard roles={['super']}>
              <BillingPage />
            </Guard>
          }
        />
        <Route
          path="/super-admin/accounts"
          element={
            <Guard roles={['super']}>
              <AdminAccounts />
            </Guard>
          }
        />
        <Route
          path="/super-admin/settings"
          element={
            <Guard roles={['super']}>
              <SiteSettings />
            </Guard>
          }
        />
        <Route
          path="/super-admin/audit"
          element={
            <Guard roles={['super']}>
              <AuditLog />
            </Guard>
          }
        />
      </Route>
      <Route path="/" element={<Navigate to="/admin" />} />
      <Route path="*" element={<Navigate to="/admin" />} />
    </Routes>
  )
}
