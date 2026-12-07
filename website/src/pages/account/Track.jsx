const steps = ['Order placed', 'Pending', 'Delivered']
const idx = {Pending: 1, Delivered: 2}

export const Track = ({status}) => {
  const cur = idx[status] ?? 0
  return (
    <div className="mt-4 flex">
      {steps.map((s, i) => (
        <div key={s} className="relative flex-1 text-center text-[11px] sm:text-xs">
          {i < 2 && (
            <div
              className={`absolute left-1/2 top-3.5 h-0.5 w-full ${i < cur ? 'bg-accent' : 'bg-gray-200'}`}
            />
          )}
          <div
            className={`relative z-10 mx-auto flex h-7 w-7 items-center justify-center rounded-full text-white ${i <= cur ? 'bg-accent' : 'bg-gray-300'}`}
          >
            {i <= cur ? '✓' : i + 1}
          </div>
          <div className={`mt-1 ${i <= cur ? 'font-medium' : 'text-gray-400'}`}>{s}</div>
        </div>
      ))}
    </div>
  )
}
