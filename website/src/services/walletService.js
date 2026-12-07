
import { api } from '../api'

// 1. Get wallet balance
export const getWalletApi = () =>
  api('/api/customer/wallet')

// 2. Get wallet transaction history
export const getWalletTransactionsApi = (page = 0, size = 10) =>
  api(`/api/customer/wallet/transactions?page=${page}&size=${size}`)

// 3. Create Razorpay order
export const createWalletOrderApi = (amount) =>
  api('/api/customer/wallet/create-order', {
    method: 'POST',
    body: { amount },
  })

// 4. Verify payment on backend
export const verifyWalletPaymentApi = (paymentData) =>
  api('/api/customer/wallet/verify-payment', {
    method: 'POST',
    body: paymentData,
  })
