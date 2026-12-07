import {Btn, Field} from '../../components/ui'
import {clean, rules} from '../../validate'
import {useAuth} from '../../auth'
import {useState} from 'react'
export function ReviewForm({p}) {
  const {user, addReview} = useAuth()
  const [r, setR] = useState(0)
  const [hv, setHv] = useState(0)
  const [t, setT] = useState('')
  const [x, setX] = useState('')
  const [er, setEr] = useState({})
  const submit = e => {
    e.preventDefault()
    const z = clean({
      rating: r ? '' : 'Please select a star rating',
      title: rules.text(t, 3, 'Title'),
      text:
        rules.text(x, 10, 'Review') ||
        (x.trim().length > 500 ? 'Review must be at most 500 characters' : ''),
    })
    setEr(z)
    if (Object.keys(z).length) return
    addReview(p.id, {
      id: 'u' + Date.now(),
      email: user.email,
      name: user.name,
      rating: r,
      title: t.trim(),
      text: x.trim(),
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      verified: true,
    })
  }
  return (
    <form noValidate onSubmit={submit} className="rounded-xl border bg-pink-50/50 p-4">
      <div className="mb-2 font-semibold">Write a review</div>
      <div className="mb-1 flex items-center gap-1" onMouseLeave={() => setHv(0)}>
        {[1, 2, 3, 4, 5].map(n => (
          <button
            type="button"
            key={n}
            aria-label={`${n} star`}
            onMouseEnter={() => setHv(n)}
            onClick={() => {
              setR(n)
              setEr({...er, rating: ''})
            }}
            className={`text-3xl leading-none ${n <= (hv || r) ? 'text-amber-500' : 'text-gray-300'}`}
          >
            &#9733;
          </button>
        ))}
      </div>
      {er.rating && <div className="mb-2 text-xs text-red-600">{er.rating}</div>}
      <Field
        label="Title *"
        value={t}
        onChange={e => setT(e.target.value)}
        error={er.title}
        maxLength={80}
      />
      <Field
        label="Your review *"
        as="textarea"
        rows={3}
        value={x}
        onChange={e => setX(e.target.value)}
        error={er.text}
        maxLength={500}
      />
      <Btn type="submit">Submit review</Btn>
    </form>
  )
}
