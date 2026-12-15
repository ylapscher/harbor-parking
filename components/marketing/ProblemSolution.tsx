import { Check, CheckCheck } from 'lucide-react'
import { SectionHeading } from '@/components/ui/Container'

const chat = [
  { from: 'Dana · 4C', text: 'Anyone have a spot free Sat night? My parents are visiting 🙏', time: '11:42 PM' },
  { from: 'Marcus · 8A', text: 'I might? Let me check with my wife', time: '11:58 PM' },
  { from: 'Dana · 4C', text: 'Is B-12 still free??', time: '9:14 AM' },
  { from: 'Priya · 12B', text: 'sorry someone took it already 😬', time: '10:03 AM' },
  { from: 'Owen · 14E', text: 'whoever is in A-07 please move, that’s MY spot', time: '10:05 AM' },
]

export function ProblemSolution() {
  return (
    <section className="bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="The problem"
          title="Your building’s parking group chat, retired."
          description="Most buildings coordinate guest parking over WhatsApp: late-night pleas, double-bookings, and nobody knowing which spots are actually free. Harbor replaces the guesswork with a live, verified system."
        />

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          {/* Before */}
          <div className="relative overflow-hidden rounded-3xl bg-stone p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink/45">Before</p>
            <div className="mt-5 overflow-hidden rounded-2xl bg-[#e9e4dc] shadow-inner">
              <div className="flex items-center gap-3 bg-[#1f2c33] px-4 py-3 text-white">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-sm">🅿️</span>
                <div>
                  <p className="text-sm font-medium">120 Pier St · Parking</p>
                  <p className="text-[11px] text-white/55">212 members · 38 unread</p>
                </div>
              </div>
              <ul className="space-y-2.5 p-4">
                {chat.map((m, i) => (
                  <li key={i} className={`max-w-[85%] rounded-lg px-3 py-2 shadow-sm ${i === 2 ? 'ml-auto bg-[#d9fdd3]' : 'bg-white'}`}>
                    <p className="text-[11px] font-semibold text-[#c2410c]">{m.from}</p>
                    <p className="text-sm text-[#111b21]">{m.text}</p>
                    <p className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
                      {m.time} {i === 2 && <CheckCheck className="h-3 w-3 text-sky-500" />}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* After */}
          <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">With Harbor</p>
            <div className="mt-5 space-y-3">
              <div className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-white/45">Spot</p>
                    <p className="font-mono text-3xl font-semibold">B-12</p>
                    <p className="mt-1 text-sm text-white/55">Ben · Apt 5E · near Elevator 3</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-ink">
                    <Check className="h-3.5 w-3.5" /> Reserved for you
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-xl bg-white/10 text-sm">
                  {[
                    ['From', 'Sat 5:00 PM'],
                    ['Until', 'Sun 11:00 AM'],
                    ['Guest', 'Silver Camry'],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-ink-2 p-3">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-white/40">{k}</p>
                      <p className="mt-0.5 font-medium">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
              {[
                'Only verified residents can share or claim',
                'Time windows make availability unambiguous',
                'A database constraint blocks double-booking',
              ].map((t) => (
                <div key={t} className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-4 py-3 text-sm text-white/75 ring-1 ring-white/5">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-accent/15 text-accent">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {t}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
