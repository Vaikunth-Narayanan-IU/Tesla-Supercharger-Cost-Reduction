import { AnimatePresence, motion } from 'framer-motion'
import { Battery, CircleDollarSign, Clock3, Gauge, Sun, X } from 'lucide-react'
import { Badge } from './Badge'
import type { Site } from '../types/site'
import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from '../utils/formatters'

interface SiteDrawerProps {
  site: Site | null
  onClose: () => void
}

const actionSteps: Record<Site['recommendedAction'], string[]> = {
  'Tariff Migration Review': ['Validate interval profile with utility tariff analyst', 'Model bill impact on current load shape', 'Prepare migration memo for approval'],
  'Solar + Storage Candidate': ['Complete conceptual sizing and roof / canopy review', 'Confirm incentive stack and capex assumptions', 'Sequence interconnection and procurement'],
  'Incentive Application Priority': ['Open document checklist immediately', 'Align site narrative with program scoring criteria', 'Submit application before the next deadline wave'],
  'Demand Charge Mitigation': ['Review charging controls and dispatch windows', 'Stress-test battery dispatch strategy', 'Track realized demand peaks weekly'],
  'Operational Review': ['Investigate uptime and peak anomalies', 'Review maintenance logs and utility events', 'Refresh site baseline before capital action'],
  'Monitor Only': ['Keep in quarterly review set', 'Re-score after new tariff or incentive updates', 'No immediate action beyond baseline tracking'],
}

export const SiteDrawer = ({ site, onClose }: SiteDrawerProps) => {
  return (
    <AnimatePresence>
      {site ? (
        <>
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="fixed right-0 top-0 z-50 h-full w-full max-w-2xl overflow-y-auto border-l border-white/10 bg-[#07090D] p-6 shadow-[0_0_80px_rgba(0,0,0,0.55)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge label={site.priorityCategory} tone={site.priorityCategory === 'Immediate Action' ? 'danger' : 'default'} />
                  <Badge label={site.recommendedAction} />
                </div>
                <h3 className="mt-4 font-display text-3xl text-white">{site.siteId}</h3>
                <p className="mt-2 text-slate-400">
                  {site.siteName} • {site.city}, {site.state}
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-full border border-white/10 bg-white/5 p-3 text-slate-300 transition hover:bg-white/10"
                aria-label="Close site drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center gap-3">
                  <CircleDollarSign className="h-5 w-5 text-signal" />
                  <p className="text-sm text-slate-300">Current Bill Structure</p>
                </div>
                <div className="mt-4 space-y-3 text-sm text-slate-400">
                  <div className="flex justify-between">
                    <span>Energy charge</span>
                    <span>{formatCurrency(site.monthlyKwh * site.energyRatePerKwh)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Demand charge</span>
                    <span>{formatCurrency(site.peakDemandKw * site.demandChargePerKw)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fixed monthly fee</span>
                    <span>{formatCurrency(site.fixedMonthlyFee)}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-3 text-white">
                    <span>Total monthly bill</span>
                    <span>{formatCurrency(site.monthlyEnergyBill)}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center gap-3">
                  <Gauge className="h-5 w-5 text-signal" />
                  <p className="text-sm text-slate-300">Tariff Recommendation</p>
                </div>
                <p className="mt-4 font-display text-2xl text-white">{site.tariffAnalysis.recommendedTariff}</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Optimized annual cost {formatCompactCurrency(site.tariffAnalysis.optimizedAnnualCost)} versus current annual cost{' '}
                  {formatCompactCurrency(site.tariffAnalysis.currentAnnualCost)}.
                </p>
                <p className="mt-4 text-sm text-slate-300">
                  Estimated annual tariff savings:{' '}
                  {formatCurrency(site.tariffAnalysis.currentAnnualCost - site.tariffAnalysis.optimizedAnnualCost)}
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center gap-3">
                  <Sun className="h-5 w-5 text-signal" />
                  <p className="text-sm text-slate-300">Solar Summary</p>
                </div>
                <div className="mt-4 space-y-3 text-sm text-slate-400">
                  <div className="flex justify-between">
                    <span>Recommended solar</span>
                    <span>{formatNumber(site.solarStorageModel.recommendedSolarKw)} kW</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Gross CapEx</span>
                    <span>{formatCompactCurrency(site.solarStorageModel.grossCapex)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>5-year net savings</span>
                    <span>{formatCompactCurrency(site.solarStorageModel.fiveYearNetSavings)}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center gap-3">
                  <Battery className="h-5 w-5 text-signal" />
                  <p className="text-sm text-slate-300">Storage Summary</p>
                </div>
                <div className="mt-4 space-y-3 text-sm text-slate-400">
                  <div className="flex justify-between">
                    <span>Recommended battery</span>
                    <span>{formatNumber(site.solarStorageModel.recommendedBatteryKwh)} kWh</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Demand charge reduction</span>
                    <span>{formatCurrency(site.solarStorageModel.demandChargeReduction)} / month</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payback period</span>
                    <span>{site.solarStorageModel.paybackPeriodYears.toFixed(1)} years</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
              <div className="flex items-center gap-3">
                <Clock3 className="h-5 w-5 text-signal" />
                <p className="text-sm text-slate-300">Incentives and Next Steps</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {site.eligiblePrograms.length > 0 ? site.eligiblePrograms.map((program) => <Badge key={program} label={program} />) : <Badge label="No active incentive match" />}
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Site Diagnostics</p>
                  <div className="mt-3 space-y-2 text-sm text-slate-400">
                    <div className="flex justify-between">
                      <span>Utilization</span>
                      <span>{formatPercent(site.utilizationRate * 100, 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Uptime</span>
                      <span>{formatPercent(site.uptimePercent, 1)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Solar feasibility</span>
                      <span>{formatNumber(site.solarFeasibilityScore)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Implementation complexity</span>
                      <span>{formatNumber(site.implementationComplexity)}</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Next Steps</p>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-400">
                    {actionSteps[site.recommendedAction].map((step) => (
                      <li key={step} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-signal" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}
