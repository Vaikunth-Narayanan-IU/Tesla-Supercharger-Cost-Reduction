import { motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  CircleDollarSign,
  GaugeCircle,
  Landmark,
  MapPinned,
  Sparkles,
} from 'lucide-react'
import { ChargingPulseNetwork } from './ChargingPulseNetwork'
import { KpiCard } from './KpiCard'
import { Badge } from './Badge'
import type { Site } from '../types/site'
import { formatCompactCurrency, formatNumber } from '../utils/formatters'

interface HeroCommandCenterProps {
  sites: Site[]
  onNavigate: (sectionId: string) => void
}

export const HeroCommandCenter = ({ sites, onNavigate }: HeroCommandCenterProps) => {
  const monthlySpend = sites.reduce((sum, site) => sum + site.monthlyEnergyBill, 0)
  const estimatedAnnualSavings = sites.reduce((sum, site) => sum + site.estimatedAnnualSavings, 0)
  const averageEffectiveCost = sites.reduce((sum, site) => sum + site.effectiveCostPerKwh, 0) / Math.max(sites.length, 1)
  const highPrioritySites = sites.filter((site) => site.priorityCategory === 'Immediate Action').length
  const incentiveEligibleSites = sites.filter((site) => site.eligiblePrograms.length > 0).length
  const solarStorageCandidates = sites.filter((site) => site.recommendedAction === 'Solar + Storage Candidate').length
  const leadSite = sites[0]

  return (
    <section id="command-center" className="scroll-mt-28">
      <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-[36px] border border-white/10 bg-white/[0.04] p-8 shadow-glow backdrop-blur"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(232,33,39,0.16),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.10),transparent_54%)]" />
          <div className="relative">
            <Badge label="Executive Cost Analytics" tone="danger" />
            <h1 className="mt-6 max-w-4xl font-display text-4xl leading-tight text-white sm:text-5xl xl:text-6xl">
              Supercharger Cost Reduction Command Center
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">
              Synthetic EV charging infrastructure analytics for tariff optimization, solar/storage prioritization, and
              incentive-driven cost reduction.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <button
                onClick={() => onNavigate('priority-engine')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-signal/30 bg-signal px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
              >
                Review Priority Engine
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => onNavigate('executive-memo')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Generate Executive Memo
                <Sparkles className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <KpiCard icon={MapPinned} label="Sites Analyzed" value={sites.length} formatter={(value) => formatNumber(value)} hint="Synthetic portfolio coverage" />
              <KpiCard
                icon={CircleDollarSign}
                label="Monthly Energy Spend"
                value={monthlySpend}
                formatter={(value) => formatCompactCurrency(value)}
                hint="Portfolio-wide monthly run rate"
              />
              <KpiCard
                icon={Landmark}
                label="Estimated Annual Savings"
                value={estimatedAnnualSavings}
                formatter={(value) => formatCompactCurrency(value)}
                hint="Modeled savings potential"
              />
              <KpiCard
                icon={GaugeCircle}
                label="Avg. Effective Cost / kWh"
                value={averageEffectiveCost}
                formatter={(value) => `$${value.toFixed(3)}`}
                hint="Weighted cost efficiency baseline"
              />
              <KpiCard icon={Activity} label="High-Priority Sites" value={highPrioritySites} formatter={(value) => formatNumber(value)} hint="Immediate Action category" />
              <KpiCard
                icon={BatteryCharging}
                label="Solar / Storage Candidates"
                value={solarStorageCandidates}
                formatter={(value) => formatNumber(value)}
                hint={`${incentiveEligibleSites} sites also show incentive eligibility`}
              />
            </div>
          </div>
        </motion.div>

        <div className="space-y-6">
          <ChargingPulseNetwork sites={sites} />

          {leadSite ? (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
              className="rounded-[32px] border border-white/10 bg-white/[0.04] p-6 shadow-panel backdrop-blur"
            >
              <div className="flex flex-wrap items-center gap-3">
                <Badge label={leadSite.priorityCategory} tone="danger" />
                <Badge label={leadSite.recommendedAction} />
              </div>
              <p className="mt-5 text-[11px] uppercase tracking-[0.28em] text-slate-500">Executive Insight</p>
              <p className="mt-3 text-lg leading-8 text-slate-100">
                The highest-value opportunities are concentrated in high-demand-charge sites with strong solar/storage
                feasibility and near-term incentive eligibility.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Lead Site</p>
                  <p className="mt-2 font-display text-2xl text-white">{leadSite.siteId}</p>
                  <p className="mt-1 text-sm text-slate-400">
                    {leadSite.city}, {leadSite.state}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Modeled Annual Savings</p>
                  <p className="mt-2 font-display text-2xl text-white">{formatCompactCurrency(leadSite.estimatedAnnualSavings)}</p>
                  <p className="mt-1 text-sm text-slate-400">Priority score {leadSite.priorityScore.toFixed(1)}</p>
                </div>
              </div>
            </motion.div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
