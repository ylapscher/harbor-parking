import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
  {
    variants: {
      tone: {
        available: 'bg-accent-soft text-accent-ink ring-accent-ink/15',
        claimed: 'bg-ink text-paper ring-ink',
        pending: 'bg-amber-50 text-amber-800 ring-amber-600/20',
        neutral: 'bg-stone text-ink/70 ring-ink/10',
        danger: 'bg-red-50 text-red-700 ring-red-600/15',
        info: 'bg-sky-50 text-sky-800 ring-sky-600/15',
        owner: 'bg-white text-ink ring-ink/15',
      },
    },
    defaultVariants: { tone: 'neutral' },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean
}

export function Badge({ className, tone, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  )
}

export function claimStatusTone(status: string | null | undefined): BadgeProps['tone'] {
  switch (status) {
    case 'confirmed': return 'available'
    case 'pending': return 'pending'
    case 'cancelled': return 'danger'
    case 'released': return 'info'
    default: return 'neutral'
  }
}
