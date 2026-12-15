import { cn } from '@/utils/cn'

/** Parking-sign mark: a rounded "P" tile with an orange availability dot. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('h-8 w-8', className)} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#0c1b2a" />
      <path
        d="M11 23V9h6.2c3 0 5 1.9 5 4.6S20.2 18.2 17.2 18.2H14.4V23H11Zm3.4-7.7h2.5c1.2 0 2-.7 2-1.7s-.8-1.7-2-1.7h-2.5v3.4Z"
        fill="#f6f1e7"
      />
      <circle cx="24" cy="23" r="3" fill="#ff7a3d" />
    </svg>
  )
}

export function Logo({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className={dark ? '[&_rect]:fill-white/10' : undefined} />
      <span className={cn('text-[17px] font-semibold tracking-tight', dark ? 'text-white' : 'text-ink')}>
        Harbor<span className={dark ? 'text-accent' : 'text-accent-ink'}>.</span>
      </span>
    </span>
  )
}
