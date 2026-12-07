import {Badge, Btn, Card, Img} from '../../components/ui'
import {Icon, PageHead, SearchBox, ATable as Table, Tabs, match} from '../../components/admin'
import {Link, useSearchParams} from 'react-router-dom'
import {cats, isLow, isOut, products} from '../../data'
import {rs} from '../../utils/format'
import {stockBadge} from './components/stockBadge'
import {useAuth} from '../../auth'
import {useState} from 'react'
export function AdminProducts() {
  const {setStock, removeProduct} = useAuth()
  const [sp, setSp] = useSearchParams()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const st = sp.get('stock') || 'All'
  const [del, setDel] = useState(null)
  const [shown, setShown] = useState(20)
  const setSt = v => {
    setSp(v === 'All' ? {} : {stock: v})
    setShown(20)
  }
  const list = [...products]
    .filter(
      p =>
        (cat === 'All' || p.cat === cat) &&
        match(q, [p.name], [p.id]) &&
        (st === 'All' || stockBadge(p) === st),
    )
    .sort((a, b) => b.id - a.id)
  const sel = 'rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm shadow-sm'
  return (
    <div>
      <PageHead
        icon="box"
        title="Products"
        sub={`${products.length} products in the store`}
        right={
          <Btn to="/admin/products/new">
            <Icon n="plus" className="mr-1.5 h-4 w-4" />
            Add product
          </Btn>
        }
      />
      <Tabs
        value={st}
        onChange={setSt}
        tabs={[
          ['All', 'All', products.length],
          ['In stock', 'In stock', products.filter(p => stockBadge(p) === 'In stock').length],
          ['Low stock', 'Low stock', products.filter(isLow).length],
          ['Out of stock', 'Out of stock', products.filter(isOut).length],
        ]}
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchBox
          className="flex-1"
          value={q}
          onChange={v => {
            setQ(v)
            setShown(20)
          }}
          placeholder="Search by product name or ID..."
        />
        <select
          value={cat}
          onChange={e => {
            setCat(e.target.value)
            setShown(20)
          }}
          className={sel}
          aria-label="Category"
        >
          <option>All</option>
          {cats.map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <Card className="rounded-2xl p-4 shadow-sm">
        <Table
          empty="No products match your search."
          head={['', 'ID', 'Product', 'Category', 'Price', 'Stock', 'Status', 'Actions']}
          rows={list.slice(0, shown).map(p => [
            <Img src={p.img} alt="" className="h-11 w-11" />,
            <span className="text-gray-500">#{p.id}</span>,
            <div>
              <div className="font-medium">{p.name}</div>
              <div className="text-xs text-gray-500">
                {p.sub}{' '}
                {p.custom && (
                  <span className="ml-1 rounded bg-pink-100 px-1.5 text-primary">New</span>
                )}
              </div>
            </div>,
            p.cat,
            rs(p.price),
            <input
              type="number"
              min="0"
              aria-label={`Stock for ${p.name}`}
              key={`${p.id}-${p.stock}`}
              defaultValue={p.stock}
              onBlur={e => {
                const n = Number(e.target.value)
                if (Number.isInteger(n) && n >= 0 && n !== p.stock) setStock(p.id, n)
                else e.target.value = p.stock
              }}
              className="w-20 rounded-lg border px-2 py-1 text-sm"
            />,
            <Badge s={stockBadge(p)} />,
            del === p.id ? (
              <span className="flex items-center gap-2 text-xs">
                Delete?
                <button
                  className="font-semibold text-red-600"
                  onClick={() => {
                    removeProduct(p.id)
                    setDel(null)
                  }}
                >
                  Yes
                </button>
                <button onClick={() => setDel(null)}>No</button>
              </span>
            ) : (
              <span className="flex gap-3 text-sm">
                <Link
                  className="font-medium text-primary hover:underline"
                  to={`/admin/products/${p.id}`}
                >
                  Edit
                </Link>
                <button className="text-red-600 hover:underline" onClick={() => setDel(p.id)}>
                  Delete
                </button>
              </span>
            ),
          ])}
        />
        {list.length > shown && (
          <div className="mt-4 text-center">
            <Btn variant="s" onClick={() => setShown(shown + 20)}>
              Show more ({list.length - shown} left)
            </Btn>
          </div>
        )}
      </Card>
    </div>
  )
}
