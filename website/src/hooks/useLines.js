import {products, sizeOf} from '../data'
import {useAuth} from '../auth'
export function useLines() {
  const {cart, settings} = useAuth()
  const gst = settings && settings.gst != null ? settings.gst : 18
  const lines = cart
    .map(c => {
      const p = products.find(x => x.id === c.id)
      if (!p) return null
      const s = sizeOf(p, c.size)
      const st = p.stock ?? Infinity
      return {
        ...p,
        size: s.l,
        price: s.price,
        old: s.old,
        q: c.q,
        issue:
          st <= 0
            ? 'Out of stock - please remove'
            : c.q > st
              ? `Only ${st} available - reduce quantity`
              : '',
      }
    })
    .filter(Boolean)
  const sub = lines.reduce((a, l) => a + l.price * l.q, 0)
  return {
    lines,
    sub,
    vat: (sub * gst) / 100,
    total: sub * (1 + gst / 100),
    gst,
    blocked: lines.some(l => l.issue),
  }
}
