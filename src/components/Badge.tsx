interface BadgeProps {
  label: string
  tone?: 'default' | 'danger' | 'success' | 'warning'
}

const toneClasses: Record<NonNullable<BadgeProps['tone']>, string> = {
  default: 'border-white/10 bg-white/5 text-slate-200',
  danger: 'border-signal/40 bg-signal/10 text-rose-100',
  success: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  warning: 'border-amber-400/30 bg-amber-400/10 text-amber-100',
}

export const Badge = ({ label, tone = 'default' }: BadgeProps) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] ${toneClasses[tone]}`}
    >
      {label}
    </span>
  )
}
