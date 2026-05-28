import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface ChartCardProps {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

export const ChartCard = ({ title, subtitle, action, children, className = '' }: ChartCardProps) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={`relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-panel backdrop-blur ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-panel-sheen opacity-70" />
      <div className="relative mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Analytics View</p>
          <h3 className="mt-2 font-display text-xl text-white">{title}</h3>
          {subtitle ? <p className="mt-2 max-w-2xl text-sm text-slate-400">{subtitle}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="relative">{children}</div>
    </motion.article>
  )
}
