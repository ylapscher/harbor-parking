import Image from 'next/image'
import { Plus } from 'lucide-react'
import driver from '@/public/images/driver.jpg'
import { SectionHeading } from '@/components/ui/Container'

const faqs = [
  [
    'Who can see and claim my spot?',
    'Only residents of your building whom an administrator has approved. Your spot is only visible to them during the window you choose.',
  ],
  [
    'What if two people try to claim the same spot?',
    'The first claim wins. A unique index in Postgres allows exactly one open claim per window, so the second request is rejected cleanly instead of double-booking.',
  ],
  [
    'Can I stop sharing early?',
    'Yes. Edit or stop a window any time from your dashboard. Claimers can also release a spot early so it opens back up for others.',
  ],
  [
    'Does it cost anything?',
    'Harbor is free for residents. Building management sets it up once and handles approvals.',
  ],
  [
    'Can it integrate with our building systems?',
    'Everything is exposed through a documented REST API (OpenAPI 3.0), so gate access, PMS or kiosk integrations can plug straight in.',
  ],
]

export function Faq() {
  return (
    <section className="bg-paper py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionHeading eyebrow="FAQ" title="Questions, answered" />
          <div className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-3xl lg:block">
            <Image src={driver} alt="Driver's hands on the steering wheel at dusk" fill placeholder="blur" sizes="35vw" className="object-cover" />
          </div>
        </div>
        <div className="divide-y divide-ink/10 border-y border-ink/10">
          {faqs.map(([q, a]) => (
            <details key={q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium text-ink">
                {q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-stone transition group-open:rotate-45 group-open:bg-accent">
                  <Plus className="h-4 w-4" />
                </span>
              </summary>
              <p className="mt-3 max-w-2xl leading-relaxed text-ink/60">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
