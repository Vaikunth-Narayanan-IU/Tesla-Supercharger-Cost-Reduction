import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  icon: LucideIcon
  title: string
  value: string
  description: string
}

export const MetricCard = ({ icon: Icon, title, value, description }: MetricCardProps) => {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black/30 p-5 backdrop-blur">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-60" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">{title}</p>
          <p className="mt-3 font-display text-3xl text-white">{value}</p>
          <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
        </div>
        <span className="rounded-2xl border border-signal/25 bg-signal/10 p-3 text-signal shadow-[0_0_40px_rgba(232,33,39,0.18)]">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  )
}
