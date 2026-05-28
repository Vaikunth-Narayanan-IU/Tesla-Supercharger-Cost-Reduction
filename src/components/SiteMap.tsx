import { motion } from 'framer-motion'
import { useState } from 'react'
import { Badge } from './Badge'
import type { Site } from '../types/site'
import { formatCompactCurrency } from '../utils/formatters'

interface SiteMapProps {
  sites: Site[]
  selectedSiteId?: string
  onSelectSite: (site: Site) => void
}

const getPriorityColor = (priorityScore: number) => {
  if (priorityScore >= 80) {
    return 'rgba(232,33,39,0.92)'
  }

  if (priorityScore >= 60) {
    return 'rgba(255,131,98,0.88)'
  }

  if (priorityScore >= 40) {
    return 'rgba(255,208,117,0.82)'
  }

  return 'rgba(148,163,184,0.72)'
}

export const SiteMap = ({ sites, selectedSiteId, onSelectSite }: SiteMapProps) => {
  const [hoveredSiteId, setHoveredSiteId] = useState<string | null>(null)
  const hoveredSite = sites.find((site) => site.siteId === hoveredSiteId)

  return (
    <div className="relative min-h-[470px] overflow-hidden rounded-[30px] border border-white/10 bg-black/35 p-4">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),transparent_42%),radial-gradient(circle_at_15%_30%,rgba(232,33,39,0.14),transparent_28%)]" />
      <div className="absolute inset-6 rounded-[26px] border border-white/5 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:44px_44px]" />

      <div className="relative h-[420px]">
        {sites.map((site) => {
          const x = ((site.longitude + 124.8) / 53.6) * 82 + 8
          const y = (1 - (site.latitude - 25.3) / 23.5) * 72 + 10
          const size = Math.min(28, 8 + site.monthlyEnergyBill / 32000)
          const isSelected = site.siteId === selectedSiteId

          return (
            <motion.button
              key={site.siteId}
              type="button"
              onMouseEnter={() => setHoveredSiteId(site.siteId)}
              onMouseLeave={() => setHoveredSiteId(null)}
              onFocus={() => setHoveredSiteId(site.siteId)}
              onBlur={() => setHoveredSiteId(null)}
              onClick={() => onSelectSite(site)}
              className="absolute rounded-full outline-none"
              style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }}
              animate={site.priorityCategory === 'Immediate Action' ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span
                className={`absolute inset-0 rounded-full border ${isSelected ? 'border-white/80' : 'border-white/15'}`}
                style={{
                  background: getPriorityColor(site.priorityScore),
                  boxShadow: `0 0 30px ${getPriorityColor(site.priorityScore)}`,
                }}
              />
              <span className="absolute inset-[30%] rounded-full bg-white/85" />
            </motion.button>
          )
        })}

        <div className="absolute left-4 top-4 max-w-sm rounded-3xl border border-white/10 bg-black/60 p-4 backdrop-blur">
          <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Synthetic Network Map</p>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            Node size tracks monthly spend. Node intensity tracks priority score. Immediate-action sites pulse to highlight where cost
            reduction attention should concentrate first.
          </p>
        </div>

        {hoveredSite ? (
          <div className="absolute bottom-4 right-4 w-full max-w-sm rounded-[28px] border border-white/10 bg-black/70 p-5 shadow-glow backdrop-blur">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-display text-2xl text-white">{hoveredSite.siteId}</p>
                <p className="mt-1 text-sm text-slate-400">
                  {hoveredSite.city}, {hoveredSite.state}
                </p>
              </div>
              <Badge label={hoveredSite.priorityCategory} tone={hoveredSite.priorityCategory === 'Immediate Action' ? 'danger' : 'default'} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-300">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Monthly Spend</p>
                <p className="mt-2 font-mono text-base text-white">{formatCompactCurrency(hoveredSite.monthlyEnergyBill)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Action</p>
                <p className="mt-2 text-white">{hoveredSite.recommendedAction}</p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
