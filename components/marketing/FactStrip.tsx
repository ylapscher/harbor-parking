const facts = [
  { value: '2 taps', label: 'to claim a neighbor’s open spot' },
  { value: '1 claim', label: 'per window, enforced in Postgres' },
  { value: '100%', label: 'of residents verified by an admin' },
  { value: '0', label: 'parking threads in the group chat' },
]

export function FactStrip() {
  return (
    <section className="border-b border-ink/8 bg-paper">
      <div className="mx-auto grid max-w-7xl grid-cols-2 px-5 sm:px-8 lg:grid-cols-4">
        {facts.map((f, i) => (
          <div
            key={f.label}
            className={`py-10 pr-6 ${i % 2 === 1 ? 'pl-6 border-l border-ink/8' : ''} ${i >= 2 ? 'border-t border-ink/8 lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l lg:pl-6' : ''}`}
          >
            <p className="text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl">{f.value}</p>
            <p className="mt-2 text-sm text-ink/55">{f.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
