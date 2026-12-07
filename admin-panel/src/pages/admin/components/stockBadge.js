import {isLow, isOut} from '../../../data'
export const stockBadge = p => (isOut(p) ? 'Out of stock' : isLow(p) ? 'Low stock' : 'In stock')
