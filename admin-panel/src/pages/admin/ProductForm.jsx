import {Btn, Card, Field} from '../../components/ui'
import {Link, useNavigate, useParams} from 'react-router-dom'
import {cats, info, mega, nextId, products} from '../../data'
import {clean, rules} from '../../validate'
import {useAuth} from '../../auth'
import {useState} from 'react'
const readImg = file =>
  new Promise((res, rej) => {
    const fr = new FileReader()
    fr.onerror = () => rej(new Error('read'))
    fr.onload = () => {
      const url = fr.result
      const im = new Image()
      im.onerror = () => res(url)
      im.onload = () => {
        try {
          const k = Math.min(1, 900 / Math.max(im.width, im.height))
          const c = document.createElement('canvas')
          c.width = Math.round(im.width * k)
          c.height = Math.round(im.height * k)
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height)
          res(c.toDataURL('image/jpeg', 0.82))
        } catch (e) {
          res(url)
        }
      }
      im.src = url
    }
    fr.readAsDataURL(file)
  })

export function ProductForm() {
  const {id} = useParams()
  const editing = id && id !== 'new' ? products.find(p => p.id === Number(id)) : null
  const {saveProduct, notify} = useAuth()
  const go = useNavigate()
  const inf = editing ? info[editing.id] || {} : {}
  const [f, setF] = useState(
    editing
      ? {
          name: editing.name,
          cat: editing.cat,
          sub: editing.sub || '',
          subOther: '',
          stock: String(editing.stock ?? 0),
          desc: inf.desc || '',
          bullets: (inf.bullets || []).join('\n'),
          img: editing.img,
          back: (editing.gallery && editing.gallery[1] && editing.gallery[1].src) || '',
          rows: editing.sizes.map(s => ({
            l: s.l,
            price: String(s.price),
            old: s.old ? String(s.old) : '',
          })),
          def: Math.max(
            0,
            editing.sizes.findIndex(s => s.l === editing.defSize),
          ),
        }
      : {
          name: '',
          cat: cats[0],
          sub: '',
          subOther: '',
          stock: '20',
          desc: '',
          bullets: '',
          img: '',
          back: '',
          rows: [{l: '', price: '', old: ''}],
          def: 0,
        },
  )
  const [er, setEr] = useState({})
  const [busy, setBusy] = useState(false)
  if (id && id !== 'new' && !editing)
    return (
      <Card className="p-8 text-center">
        Product not found.{' '}
        <Link to="/admin/products" className="text-primary">
          Back to products
        </Link>
      </Card>
    )
  const subs = (mega[f.cat] || []).flatMap(g => g[1])
  const subVal = (f.sub === '__other' ? f.subOther : f.sub).trim()
  const set = k => e => {
    setF({...f, [k]: e.target.value})
    if (er[k]) setEr({...er, [k]: ''})
  }
  const setRow = (i, k, v) =>
    setF({...f, rows: f.rows.map((r, j) => (j === i ? {...r, [k]: v} : r))})
  const pick = k => async e => {
    const file = e.target.files[0]
    if (!file) return
    const bad = !/^image\/(jpeg|png|webp)$/.test(file.type)
      ? 'Only JPG, PNG or WEBP images are allowed'
      : file.size > 5 * 1024 * 1024
        ? 'Image must be under 5 MB'
        : ''
    if (bad) {
      setEr({...er, [k]: bad})
      return
    }
    setBusy(true)
    try {
      const url = await readImg(file)
      setF(x => ({...x, [k]: url}))
      setEr(x => ({...x, [k]: ''}))
    } catch (err) {
      setEr(x => ({...x, [k]: 'Could not read this image'}))
    }
    setBusy(false)
  }
  const validate = () => {
    const e = {}
    e.name =
      rules.text(f.name, 3, 'Product name') ||
      (f.name.trim().length > 80 ? 'Product name must be at most 80 characters' : '')
    e.sub = subVal ? '' : 'Select or enter a subcategory'
    e.stock = rules.num(f.stock, 0, 100000, 'Stock')
    e.desc = rules.text(f.desc, 20, 'Description')
    const lines = f.bullets
      .split('\n')
      .map(x => x.trim())
      .filter(Boolean)
    e.bullets =
      lines.length > 8
        ? 'Use at most 8 points'
        : lines.some(x => x.length > 120)
          ? 'Each point must be under 120 characters'
          : ''
    e.img = f.img ? '' : 'Please upload the main product image'
    const seen = new Set()
    const rr = f.rows.map(r => {
      const o = {}
      const l = r.l.trim()
      o.l = !l
        ? 'Size is required'
        : l.length > 20
          ? 'Max 20 characters'
          : seen.has(l.toLowerCase())
            ? 'Duplicate size'
            : ''
      seen.add(l.toLowerCase())
      o.price = rules.num(r.price, 1, 1000000, 'Price')
      o.old =
        r.old !== ''
          ? rules.num(r.old, 1, 1000000, 'MRP') ||
            (Number(r.old) <= Number(r.price) ? 'MRP must be higher than the price' : '')
          : ''
      return clean(o)
    })
    const out = clean(e)
    if (rr.some(x => Object.keys(x).length)) out.rows = rr
    return out
  }
  const submit = ev => {
    ev.preventDefault()
    const r = validate()
    setEr(r)
    if (Object.keys(r).length) {
      return
    }
    const rows = f.rows.map(x => ({
      l: x.l.trim(),
      price: Number(x.price),
      old: x.old !== '' ? Number(x.old) : undefined,
    }))
    const d = rows[f.def] || rows[0]
    const p = {
      ...(editing || {}),
      id: editing ? editing.id : nextId(),
      name: f.name.trim(),
      cat: f.cat,
      sub: subVal,
      sizes: rows,
      defSize: d.l,
      price: d.price,
      old: d.old || 0,
      stock: Number(f.stock),
      rating: editing ? editing.rating : 4.5,
      img: f.img,
      desc: f.desc.trim(),
      bullets: f.bullets
        .split('\n')
        .map(x => x.trim())
        .filter(Boolean),
      type: 'All skin types',
      custom: editing ? !!editing.custom : true,
    }
    if (f.back)
      p.gallery = [
        {src: f.img, label: 'Front'},
        {src: f.back, label: 'Back'},
      ]
    else p.gallery = undefined
    if (saveProduct(p)) {
      notify(`${p.name} ${editing ? 'updated' : 'added'}. It is now live on the store.`)
      go('/admin/products')
    }
  }
  const rowErr = (i, k) => er.rows && er.rows[i] && er.rows[i][k]
  const inp =
    'mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40'
  return (
    <form noValidate onSubmit={submit}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{editing ? 'Edit product' : 'Add product'}</h1>
        <Link to="/admin/products" className="text-sm text-primary">
          &larr; Back to products
        </Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="p-4">
            <div className="mb-3 font-medium">Basic details</div>
            <Field label="Product name *" value={f.name} onChange={set('name')} error={er.name} />
            <div className="grid gap-x-4 sm:grid-cols-2">
              <Field
                label="Category *"
                as="select"
                value={f.cat}
                onChange={e => setF({...f, cat: e.target.value, sub: ''})}
              >
                {cats.map(c => (
                  <option key={c}>{c}</option>
                ))}
              </Field>
              <Field
                label="Subcategory *"
                as="select"
                value={f.sub}
                onChange={set('sub')}
                error={er.sub}
              >
                <option value="">Select subcategory</option>
                {subs.map(s => (
                  <option key={s}>{s}</option>
                ))}
                <option value="__other">Other (type below)</option>
              </Field>
            </div>
            {f.sub === '__other' && (
              <Field label="New subcategory name" value={f.subOther} onChange={set('subOther')} />
            )}
            <Field
              label="Description *"
              as="textarea"
              rows={4}
              value={f.desc}
              onChange={set('desc')}
              error={er.desc}
            />
            <Field
              label="Key points (one per line, up to 8)"
              as="textarea"
              rows={4}
              value={f.bullets}
              onChange={set('bullets')}
              error={er.bullets}
            />
          </Card>
          <Card className="p-4">
            <div className="mb-1 font-medium">Sizes and prices *</div>
            <p className="mb-3 text-xs text-gray-500">
              Add each size (for example 30 ml, 50 g) with its price. The selected default is shown
              on the product card.
            </p>
            {f.rows.map((r, i) => (
              <div
                key={i}
                className="mb-3 grid items-start gap-2 sm:grid-cols-[1.2fr_1fr_1fr_auto_auto]"
              >
                <div>
                  <input
                    aria-label={`Size ${i + 1}`}
                    placeholder="e.g. 50 ml"
                    value={r.l}
                    onChange={e => setRow(i, 'l', e.target.value)}
                    className={`${inp} ${rowErr(i, 'l') ? 'border-red-500' : ''}`}
                  />
                  {rowErr(i, 'l') && <span className="text-xs text-red-600">{rowErr(i, 'l')}</span>}
                </div>
                <div>
                  <input
                    aria-label={`Price ${i + 1}`}
                    inputMode="numeric"
                    placeholder="Price (\u20b9)"
                    value={r.price}
                    onChange={e => setRow(i, 'price', e.target.value)}
                    className={`${inp} ${rowErr(i, 'price') ? 'border-red-500' : ''}`}
                  />
                  {rowErr(i, 'price') && (
                    <span className="text-xs text-red-600">{rowErr(i, 'price')}</span>
                  )}
                </div>
                <div>
                  <input
                    aria-label={`MRP ${i + 1}`}
                    inputMode="numeric"
                    placeholder="MRP (optional)"
                    value={r.old}
                    onChange={e => setRow(i, 'old', e.target.value)}
                    className={`${inp} ${rowErr(i, 'old') ? 'border-red-500' : ''}`}
                  />
                  {rowErr(i, 'old') && (
                    <span className="text-xs text-red-600">{rowErr(i, 'old')}</span>
                  )}
                </div>
                <label className="mt-3 flex items-center gap-1 text-xs">
                  <input
                    type="radio"
                    name="def"
                    checked={f.def === i}
                    onChange={() => setF({...f, def: i})}
                  />
                  Default
                </label>
                <button
                  type="button"
                  aria-label={`Remove size ${i + 1}`}
                  disabled={f.rows.length === 1}
                  onClick={() =>
                    setF({
                      ...f,
                      rows: f.rows.filter((_, j) => j !== i),
                      def: f.def >= f.rows.length - 1 ? 0 : f.def,
                    })
                  }
                  className="mt-2 text-sm text-red-600 disabled:opacity-30"
                >
                  Remove
                </button>
              </div>
            ))}
            {f.rows.length < 8 && (
              <Btn
                type="button"
                variant="s"
                onClick={() => setF({...f, rows: [...f.rows, {l: '', price: '', old: ''}]})}
              >
                + Add size
              </Btn>
            )}
          </Card>
        </div>
        <div className="space-y-4">
          <Card className="p-4">
            <div className="mb-3 font-medium">Stock</div>
            <Field
              label="Units in stock *"
              inputMode="numeric"
              value={f.stock}
              onChange={set('stock')}
              error={er.stock}
            />
            <p className="text-xs text-gray-500">
              Set 0 to show "Out of stock" to buyers. Buyers see "Only N left" when 5 or fewer
              remain.
            </p>
          </Card>
          <Card className="p-4">
            <div className="mb-3 font-medium">Images</div>
            <label className="block text-sm font-medium">
              Main (front) image *
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={pick('img')}
                className="mt-1 block w-full text-sm"
              />
            </label>
            {er.img && <div className="mt-1 text-xs text-red-600">{er.img}</div>}
            {f.img && (
              <img
                src={f.img}
                alt="Front preview"
                className="mt-2 h-36 w-full rounded-lg bg-pink-50 object-contain"
              />
            )}
            <label className="mt-4 block text-sm font-medium">
              Back image (optional)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={pick('back')}
                className="mt-1 block w-full text-sm"
              />
            </label>
            {er.back && <div className="mt-1 text-xs text-red-600">{er.back}</div>}
            {f.back && (
              <img
                src={f.back}
                alt="Back preview"
                className="mt-2 h-36 w-full rounded-lg bg-pink-50 object-contain"
              />
            )}
          </Card>
          <Btn type="submit" disabled={busy} className="w-full py-3">
            {busy ? 'Processing image...' : editing ? 'Save changes' : 'Add product'}
          </Btn>
        </div>
      </div>
    </form>
  )
}
