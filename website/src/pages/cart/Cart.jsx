import {Btn, Card, Img} from '../../components/ui'
import {CartWrap} from './CartWrap'
import {Link} from 'react-router-dom'
import {Summary} from './Summary'
import {aed} from '../../utils/format'
import {useAuth} from '../../auth'
import {useLines} from './useLines'
export function Cart() {
  const {setQty, removeItem} = useAuth()
  const {lines, sub, vat, total, gst, blocked} = useLines()
  if (!lines.length)
    return (
      <CartWrap>
        <Card className="p-10 text-center">
          <h1 className="text-2xl font-semibold">Your cart is empty</h1>
          <p className="mt-2 text-gray-500">Add products to start your order.</p>
          <Btn to="/products" className="mt-5">
            Shop Now
          </Btn>
        </Card>
      </CartWrap>
    )
  return (
    <CartWrap>
      <h1 className="mb-5 text-3xl font-bold">Your Cart</h1>
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <div className="space-y-3">
          {lines.map(l => (
            <Card key={`${l.id}-${l.size}`} className="flex flex-wrap items-center gap-4 p-3">
              <Img src={l.img} alt={l.name} className="h-20 w-20 shrink-0" />
              <div className="min-w-[140px] flex-1">
                <Link to={`/products/${l.id}`} className="font-medium">
                  {l.name}
                </Link>
                <div className="text-xs text-gray-500">Size: {l.size}</div>
                {l.issue && <div className="text-xs font-semibold text-red-600">{l.issue}</div>}
                <div className="text-sm text-gray-500">{aed(l.price)}</div>
                <button
                  onClick={() => removeItem(l.id, l.size)}
                  className="mt-1 text-xs text-red-600"
                >
                  Remove
                </button>
              </div>
              <div className="flex items-center rounded-lg border">
                <button
                  aria-label="Decrease quantity"
                  className="px-3 py-1.5"
                  onClick={() => setQty(l.id, l.size, l.q - 1)}
                >
                  -
                </button>
                <span className="w-8 text-center text-sm">{l.q}</span>
                <button
                  aria-label="Increase quantity"
                  className="px-3 py-1.5"
                  onClick={() => setQty(l.id, l.size, l.q + 1)}
                >
                  +
                </button>
              </div>
              <div className="w-24 text-right font-semibold">{aed(l.price * l.q)}</div>
            </Card>
          ))}
        </div>
        <Card className="h-fit p-4">
          <h2 className="mb-3 text-lg font-semibold">Order summary</h2>
          <Summary sub={sub} vat={vat} total={total} gst={gst} />
          {blocked ? (
            <>
              <Btn type="button" disabled className="mt-4 w-full py-3 opacity-50">
                Proceed to checkout
              </Btn>
              <p className="mt-2 text-xs text-red-600">
                Please fix the items marked in red to continue.
              </p>
            </>
          ) : (
            <Btn to="/checkout" className="mt-4 w-full py-3">
              Proceed to checkout
            </Btn>
          )}
        </Card>
      </div>
    </CartWrap>
  )
}
