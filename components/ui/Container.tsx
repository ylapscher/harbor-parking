import { cn } from '@/utils/cn'

export function Container({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mx-auto w-full max-w-7xl px-5 sm:px-8', className)} {...props} />
}

export function Eyebrow({ className, children, dark }: { className?: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em]',
        dark ? 'text-accent' : 'text-accent-ink',
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', dark ? 'bg-accent' : 'bg-accent-ink')} aria-hidden />
      {children}
    </p>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  dark,
  center,
  className,
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  dark?: boolean
  center?: boolean
  className?: string
}) {
  return (
    <div className={cn('max-w-2xl', center && 'mx-auto text-center', className)}>
      {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
      <h2
        className={cn(
          'mt-4 text-4xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl',
          dark ? 'text-white' : 'text-ink'
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn('mt-5 text-lg leading-relaxed text-pretty', dark ? 'text-white/65' : 'text-ink/65')}>
          {description}
        </p>
      )}
    </div>
  )
}
