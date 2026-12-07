import {aed} from '../../utils/format'
export const Summary = ({sub, vat, total, gst = 18}) => (
  <div className="space-y-2 text-sm">
    <div className="flex justify-between">
      <span>Subtotal</span>
      <span>{aed(sub)}</span>
    </div>
    <div className="flex justify-between">
      <span>GST ({gst}%)</span>
      <span>{aed(vat)}</span>
    </div>
    <div className="flex justify-between border-t pt-2 text-base font-semibold">
      <span>Total</span>
      <span>{aed(total)}</span>
    </div>
  </div>
)
