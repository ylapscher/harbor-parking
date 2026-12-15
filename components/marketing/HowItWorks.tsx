import Image, { type StaticImageData } from 'next/image'
import { SectionHeading } from '@/components/ui/Container'
import building from '@/public/images/building.jpg'
import carEntrance from '@/public/images/car-entrance.jpg'
import aerialCar from '@/public/images/aerial-car.jpg'

const steps: { n: string; title: string; body: string; img: StaticImageData; alt: string }[] = [
  {
    n: '01',
    title: 'Register your spot',
    body: 'Add your assigned spot and nearest elevator. A building admin verifies you actually own it, once.',
    img: building,
    alt: 'Modern apartment building facade',
  },
  {
    n: '02',
    title: 'Share a time window',
    body: 'Heading to work or out of town? Open your spot for exactly the hours you’re away. One tap to stop sharing.',
    img: carEntrance,
    alt: 'Blue car parked by a garage entrance',
  },
  {
    n: '03',
    title: 'Neighbors claim it',
    body: 'Residents see open spots on a live garage map and claim in two taps. First come, first served, never double-booked.',
    img: aerialCar,
    alt: 'Aerial view of a car pulling into a marked parking space',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-mist py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps from empty spot to happy neighbor"
          description="Harbor fits how residents already live: share when you’re out, claim when you need one."
        />
        <ol className="mt-16 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="group overflow-hidden rounded-3xl bg-white ring-1 ring-ink/8">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={s.img}
                  alt={s.alt}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 rounded-full bg-paper/90 px-3 py-1 font-mono text-xs font-semibold text-ink backdrop-blur">
                  {s.n}
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold tracking-tight text-ink">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-ink/60">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
