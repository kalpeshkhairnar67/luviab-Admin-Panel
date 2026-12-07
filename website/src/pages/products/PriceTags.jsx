import {pct} from '../../utils/format'
export const Off = ({p}) =>
  pct(p) > 0 ? (
    <span className="absolute left-2 top-2 z-10 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-white shadow">
      {pct(p)}% OFF
    </span>
  ) : null

export const Mrp = ({p}) =>
  p.old ? (
    <span className="ml-2 text-xs font-normal text-gray-400 line-through">
      &#8377;{p.old.toLocaleString('en-IN')}
    </span>
  ) : null
