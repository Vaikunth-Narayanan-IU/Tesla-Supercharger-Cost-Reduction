import { AnimatePresence, motion } from 'framer-motion'
import { Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from './ChartCard'
import { Badge } from './Badge'
import { Slider } from './Slider'
import type { PriorityWeights, Site } from '../types/site'
import { formatNumber } from '../utils/formatters'

interface PriorityEngineProps {
  sites: Site[]
  weights: PriorityWeights
  onChange: (nextWeights: PriorityWeights) => void
  onSelectSite: (site: Site) => void
}

export const PriorityEngine = ({ sites, weights, onChange, onSelectSite }: PriorityEngineProps) => {
  const topSite = sites[0]
  const categoryDistribution = ['Immediate Action', 'Model Further', 'Monitor', 'Low Priority'].map((category) => ({
    category,
    count: sites.filter((site) => site.priorityCategory === category).length,
  }))

  const ranking = sites.slice(0, 15)
  const driverData =
    topSite?.priorityBreakdown.drivers.map((driver) => ({
      label: driver.label,
      contribution: driver.weightedContribution,
    })) ?? []

  return (
    <section id="priority-engine" className="scroll-mt-28 pt-20">
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Priority Engine</p>
        <h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">Reweight the decision model and watch the ranking update live.</h2>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
        <div className="space-y-6">
          <ChartCard title="Priority Formula" subtitle="This score approximates where an operations team should focus first across competing cost-reduction levers.">
            <div className="rounded-3xl border border-white/10 bg-black/30 p-5 font-mono text-sm leading-7 text-slate-200">
              Priority Score = (Annual Savings x {weights.annualSavings}% + Incentive Value x {weights.incentiveValue}% + Solar/Storage Fit x{' '}
              {weights.solarStorageFit}% + Demand Charge Reduction x {weights.demandChargeReduction}% + Utilization / Strategic Importance x{' '}
              {weights.utilizationImportance}%) - (Implementation Complexity x {weights.implementationComplexity}%)
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-400">
              This score is designed to approximate where an operations team should focus first based on savings potential, incentive value,
              solar/storage fit, demand charge exposure, utilization importance, and implementation complexity.
            </p>
          </ChartCard>

          <ChartCard title="Weight Sliders" subtitle="Adjust weights to stress-test different executive decision styles.">
            <div className="space-y-4">
              <Slider label="Annual Savings Potential" value={weights.annualSavings} min={5} max={50} onChange={(value) => onChange({ ...weights, annualSavings: value })} suffix="%" />
              <Slider label="Incentive Value" value={weights.incentiveValue} min={0} max={35} onChange={(value) => onChange({ ...weights, incentiveValue: value })} suffix="%" />
              <Slider label="Solar / Storage Fit" value={weights.solarStorageFit} min={0} max={30} onChange={(value) => onChange({ ...weights, solarStorageFit: value })} suffix="%" />
              <Slider
                label="Demand Charge Reduction"
                value={weights.demandChargeReduction}
                min={0}
                max={30}
                onChange={(value) => onChange({ ...weights, demandChargeReduction: value })}
                suffix="%"
              />
              <Slider
                label="Utilization / Strategic Importance"
                value={weights.utilizationImportance}
                min={0}
                max={25}
                onChange={(value) => onChange({ ...weights, utilizationImportance: value })}
                suffix="%"
              />
              <Slider
                label="Implementation Complexity Penalty"
                value={weights.implementationComplexity}
                min={0}
                max={20}
                onChange={(value) => onChange({ ...weights, implementationComplexity: value })}
                suffix="%"
              />
            </div>
          </ChartCard>
        </div>

        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Score Drivers" subtitle={`Top-site breakdown for ${topSite?.siteId ?? 'the leading site'}.`}>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={driverData} layout="vertical">
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <YAxis type="category" dataKey="label" tick={{ fill: '#94A3B8', fontSize: 12 }} width={150} />
                    <Tooltip contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }} />
                    <Bar dataKey="contribution" fill="rgba(232,33,39,0.85)" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard title="Priority Category Distribution" subtitle="How the current weighting model segments the filtered portfolio.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryDistribution} dataKey="count" nameKey="category" innerRadius={55} outerRadius={88} paddingAngle={4} fill="#E82127" />
                    <Tooltip contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <ChartCard title="Top 15 Ranked Sites" subtitle="Ranking updates immediately as score weights change.">
            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {ranking.map((site, index) => (
                  <motion.button
                    key={site.siteId}
                    layout
                    onClick={() => onSelectSite(site)}
                    className="flex w-full items-center justify-between rounded-[24px] border border-white/10 bg-black/25 px-4 py-3 text-left transition hover:border-signal/30 hover:bg-white/[0.04]"
                  >
                    <div className="flex items-center gap-4">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 font-mono text-sm text-slate-300">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-mono text-sm text-white">{site.siteId}</p>
                        <p className="mt-1 text-sm text-slate-400">
                          {site.city}, {site.state} • {site.recommendedAction}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge label={site.priorityCategory} tone={site.priorityCategory === 'Immediate Action' ? 'danger' : 'default'} />
                      <p className="font-display text-xl text-white">{formatNumber(site.priorityScore, 1)}</p>
                    </div>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          </ChartCard>
        </div>
      </div>
    </section>
  )
}
