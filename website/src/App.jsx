import {AccountLayout} from './pages/account/AccountLayout'
import {Awareness} from './pages/awareness/Awareness'
import {Cart} from './pages/cart/Cart'
import {Checkout} from './pages/cart/Checkout'
import {CompetitionRegister} from './pages/competitions/CompetitionRegister'
import {Competitions} from './pages/competitions/Competitions'
import {EventRegister} from './pages/awareness/EventRegister'
import {Home} from './pages/home/Home'
import {Info} from './pages/info/Info'
import {Login} from './pages/auth/Login'
import {Navigate, Route, Routes} from 'react-router-dom'
import {Orders} from './pages/account/Orders'
import {PrivacyPolicy} from './pages/info/PrivacyPolicy'
import {ProductDetails} from './pages/products/ProductDetails'
import {Products} from './pages/products/Products'
import {Profile} from './pages/account/Profile'
import {PublicLayout} from './components/layout/PublicLayout'
import {Register} from './pages/auth/Register'
import {Registrations} from './pages/account/Registrations'
import {Schedule} from './pages/competitions/Schedule'
import {Services} from './pages/services/Services'
import {TermsAndConditions} from './pages/info/TermsAndConditions'
import {Wallet} from './pages/account/Wallet'
import {Wishlist} from './pages/wishlist/Wishlist'

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/services" element={<Services />} />
        <Route path="/competitions" element={<Competitions />} />
        <Route path="/competitions/register" element={<CompetitionRegister />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/awareness" element={<Awareness />} />
        <Route path="/awareness/register" element={<EventRegister />} />
        <Route path="/account" element={<AccountLayout />}>
          <Route index element={<Profile />} />
          <Route path="orders" element={<Orders />} />
          <Route path="wallet" element={<Wallet />} />
          <Route path="registrations" element={<Registrations />} />
        </Route>
        <Route path="/page/terms" element={<TermsAndConditions />} />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route path="/page/privacy" element={<PrivacyPolicy />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/page/:slug" element={<Info />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route path="/dashboard/*" element={<Navigate to="/account" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}