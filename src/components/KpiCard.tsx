import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCountUp } from '../hooks/useCountUp'

interface KpiCardProps {
  icon: LucideIcon
  label: string
  value: number
  formatter: (value: number) => string
  hint: string
}

export const KpiCard = ({ icon: Icon, label, value, formatter, hint }: KpiCardProps) => {
  const animatedValue = useCountUp(value, 1400, true)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-signal/10 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">{label}</p>
          <p className="mt-3 font-display text-3xl text-white">{formatter(animatedValue)}</p>
          <p className="mt-2 text-sm text-slate-400">{hint}</p>
        </div>
        <span className="rounded-2xl border border-white/10 bg-white/5 p-3 text-signal">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </motion.div>
  )
}
