import { motion } from 'framer-motion'
import type { Site } from '../types/site'

interface ChargingPulseNetworkProps {
  sites: Site[]
}

const normalizePoint = (value: number, min: number, max: number) => ((value - min) / (max - min || 1)) * 100

export const ChargingPulseNetwork = ({ sites }: ChargingPulseNetworkProps) => {
  const points = sites.slice(0, 12).map((site) => ({
    site,
    x: normalizePoint(site.longitude, -124.8, -71.2),
    y: 100 - normalizePoint(site.latitude, 25.3, 48.8),
  }))

  const edges = points
    .map((point, index) => {
      const next = points[index + 1]
      if (!next) {
        return null
      }

      return { from: point, to: next }
    })
    .filter(Boolean)

  return (
    <div className="relative h-[320px] overflow-hidden rounded-[34px] border border-white/10 bg-black/35 shadow-glow">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,33,39,0.18),transparent_38%),linear-gradient(135deg,rgba(255,255,255,0.05),transparent_50%)]" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="pulse-line" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
            <stop offset="50%" stopColor="rgba(232,33,39,0.85)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
          </linearGradient>
        </defs>
        {edges.map((edge, index) =>
          edge ? (
            <g key={`${edge.from.site.siteId}-${edge.to.site.siteId}`}>
              <line
                x1={edge.from.x}
                y1={edge.from.y}
                x2={edge.to.x}
                y2={edge.to.y}
                stroke="url(#pulse-line)"
                strokeWidth="0.25"
                strokeDasharray="1.2 0.8"
                opacity="0.8"
              />
              <motion.circle
                r="0.65"
                fill="#E82127"
                animate={{
                  cx: [edge.from.x, edge.to.x],
                  cy: [edge.from.y, edge.to.y],
                  opacity: [0.35, 1, 0.35],
                }}
                transition={{
                  duration: 2.4 + index * 0.12,
                  repeat: Infinity,
                  ease: 'linear',
                  delay: index * 0.1,
                }}
              />
            </g>
          ) : null,
        )}

        {points.map((point, index) => (
          <g key={point.site.siteId}>
            <motion.circle
              cx={point.x}
              cy={point.y}
              r={1 + point.site.priorityScore / 52}
              fill="rgba(232,33,39,0.12)"
              stroke="rgba(232,33,39,0.8)"
              strokeWidth="0.25"
              animate={{ opacity: [0.25, 0.8, 0.25] }}
              transition={{ duration: 3 + index * 0.12, repeat: Infinity, ease: 'easeInOut' }}
            />
            <circle cx={point.x} cy={point.y} r="0.65" fill="#F8FAFC" />
          </g>
        ))}
      </svg>

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-white/10 bg-black/45 px-5 py-4 backdrop-blur">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Synthetic Network Pulse</p>
          <p className="mt-2 text-sm text-slate-300">High-priority nodes pulse brightest as modeled savings concentration increases.</p>
        </div>
        <div className="hidden items-center gap-5 text-[11px] uppercase tracking-[0.22em] text-slate-500 md:flex">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-white" />
            Network node
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-signal shadow-[0_0_14px_rgba(232,33,39,0.6)]" />
            Live pulse
          </span>
        </div>
      </div>
    </div>
  )
}
