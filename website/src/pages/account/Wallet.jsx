
import { Badge, Btn, Card, Field, Table } from '../../components/ui'
import { rules } from '../../validate'
import { useAuth } from '../../auth'
import { useCallback, useEffect, useState } from 'react'
import {
  getWalletApi,
  getWalletTransactionsApi,
  createWalletOrderApi,
  verifyWalletPaymentApi,
} from '../../services/walletService'

export function Wallet() {
  const { wallet } = useAuth()

  const [amt, setAmt] = useState('')
  const [m, setM] = useState('')
  const [done, setDone] = useState(null)
  const [balance, setBalance] = useState(Number(wallet?.balance || 0))
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loadingWallet, setLoadingWallet] = useState(true)

  const rs = n =>
    '\u20b9' + Number(n || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  const err = amt === ''
    ? ''
    : rules.num(amt, 100, 100000, 'Amount')

  const ready = amt !== '' && !err && m && !loading

  const refreshWallet = useCallback(async () => {
    setLoadingWallet(true)

    try {
      const [walletResponse, transactionResponse] = await Promise.all([
        getWalletApi(),
        getWalletTransactionsApi(0, 10),
      ])

      const walletData = walletResponse?.data ?? walletResponse
      const transactionData = transactionResponse?.data ?? transactionResponse

      setBalance(Number(walletData?.balance ?? 0))

      const rows = Array.isArray(transactionData)
        ? transactionData
        : transactionData?.content ?? []

      setTransactions(rows)
    } catch (e) {
      setError(e.message || 'Unable to load wallet details.')
    } finally {
      setLoadingWallet(false)
    }
  }, [])

  useEffect(() => {
    refreshWallet()
  }, [refreshWallet])

  const startPayment = async () => {
    if (!ready) return

    setLoading(true)
    setError('')
    setDone(null)

    try {
      if (!window.Razorpay) {
        throw new Error(
          'Razorpay Checkout is not loaded. Check frontend/index.html.'
        )
      }

      // Step 1: Ask backend to create a Razorpay order
      const orderResponse = await createWalletOrderApi(Number(amt))
      const order = orderResponse?.data ?? orderResponse

      if (!order?.orderId || !order?.keyId || !order?.amount) {
        throw new Error('Invalid order response from backend.')
      }

      // Step 2: Open Razorpay Checkout
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'Laviab',
        description: 'Wallet top-up',
        order_id: order.orderId,
        prefill: {},
        notes: {
          purpose: 'LAVIAB_WALLET_ADD_MONEY',
        },

        handler: async response => {
          setLoading(true)
          setError('')

          try {
            // Step 3: Backend verifies signature and captured payment
            await verifyWalletPaymentApi({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            })

            // Step 4: Display balance and transactions from backend
            await refreshWallet()

            setDone({
              amount: Number(amt),
              method: m,
              reference: response.razorpay_payment_id,
            })

            setAmt('')
            setM('')
          } catch (e) {
            setError(
              e.message ||
              'Payment verification failed. Check your wallet before retrying.'
            )
          } finally {
            setLoading(false)
          }
        },

        modal: {
          ondismiss: () => {
            setLoading(false)
          },
        },

        theme: {
          color: '#0d9488',
        },
      }

      const checkout = new window.Razorpay(options)

      checkout.on('payment.failed', response => {
        setError(
          response?.error?.description ||
          'Payment failed. Please try again.'
        )
        setLoading(false)
      })

      checkout.open()
    } catch (e) {
      setError(e.message || 'Unable to start payment.')
      setLoading(false)
    }
  }

  const formatDate = value => {
    if (!value) return '-'

    const date = new Date(value)
    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleDateString('en-IN')
  }

  const transactionRows = transactions.map(t => {
    const type = String(t.transactionType || t.type || '').toUpperCase()
    const amount = Number(t.amount || 0)
    const isDebit = type === 'DEBIT'

    return [
      formatDate(t.createdAt || t.date),
      t.transactionType || t.type || '-',
      t.description || t.method || '-',
      <span className={isDebit ? 'text-red-600' : 'text-green-700'}>
        {isDebit ? '-' : '+'}{rs(amount)}
      </span>,
      <Badge s={t.status || 'SUCCESS'} />,
    ]
  })

  return (
    <div className="max-w-2xl">
      <h1 className="mb-4 text-xl font-semibold">Wallet</h1>

      <Card className="mb-4 border-accent/40 bg-teal-50 p-5">
        <div className="text-xs text-gray-500">Available Balance</div>

        <div className="text-3xl font-bold text-accent">
          {rs(balance)}
        </div>

        <div className="mt-1 text-xs text-gray-500">
          Orders are paid from this wallet at checkout.
        </div>
      </Card>

      <Card className="mb-4 p-4">
        <div className="mb-3 font-medium">Add Money</div>

        {done ? (
          <div className="text-center">
            <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
              &#10003;
            </div>

            <div className="text-xl font-semibold text-accent">
              {rs(done.amount)} added to your wallet
            </div>

            <p className="mt-1 text-sm text-gray-600">
              Payment reference: {done.reference}
            </p>

            <p className="text-sm text-gray-600">
              New balance: <b>{rs(balance)}</b>
            </p>

            <Btn className="mt-4" onClick={() => setDone(null)}>
              Add more money
            </Btn>
          </div>
        ) : (
          <div>
            <Field
              label="Amount (₹)"
              type="number"
              inputMode="decimal"
              placeholder="Enter amount, e.g. 1000"
              value={amt}
              onChange={e => setAmt(e.target.value)}
              error={err}
            />

            <div className="-mt-1 mb-3 flex flex-wrap gap-2">
              {[500, 1000, 2000, 5000].map(n => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setAmt(String(n))}
                  className="rounded-full border px-3 py-1 text-xs text-primary hover:bg-pink-50"
                  disabled={loading}
                >
                  + {rs(n)}
                </button>
              ))}
            </div>

            <Field
              label="Payment method"
              as="select"
              value={m}
              onChange={e => setM(e.target.value)}
            >
              <option value="">Select payment method</option>
              <option value="UPI">UPI</option>
              {/* <option value="Google Pay">Google Pay</option> */}
              
              <option value="Card">Card</option>
              
            </Field>

            <p className="mt-2 text-xs text-gray-500">
              Razorpay Checkout will show the payment methods available
              for your Test Mode account. The selected method here is a
              preference; Razorpay controls the actual checkout methods.
            </p>

            <Btn
              className="mt-3"
              onClick={startPayment}
              disabled={!ready}
            >
              {loading ? 'Processing...' : `Pay ${amt ? rs(amt) : ''}`}
            </Btn>
          </div>
        )}

        {error && (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        {loadingWallet && (
          <p className="mt-2 text-sm text-gray-500">
            Loading wallet details...
          </p>
        )}
      </Card>

      <Card className="p-4">
        <div className="mb-2 font-medium">Transaction History</div>

        <Table
          head={['Date', 'Type', 'Description', 'Amount', 'Status']}
          rows={transactionRows}
        />

        {!loadingWallet && transactions.length === 0 && (
          <p className="mt-3 text-sm text-gray-500">
            No transactions found.
          </p>
        )}

        <Btn
          className="mt-3"
          onClick={refreshWallet}
          disabled={loadingWallet}
        >
          Refresh wallet
        </Btn>
      </Card>
    </div>
  )
}
