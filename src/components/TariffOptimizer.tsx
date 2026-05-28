import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from './ChartCard'
import { Badge } from './Badge'
import type { Site } from '../types/site'
import { formatCompactCurrency, formatCurrency } from '../utils/formatters'

interface TariffOptimizerProps {
  sites: Site[]
  selectedSiteId?: string
  onSelectSite: (site: Site) => void
}

export const TariffOptimizer = ({ sites, selectedSiteId, onSelectSite }: TariffOptimizerProps) => {
  const selectedSite = sites.find((site) => site.siteId === selectedSiteId) ?? sites[0]
  const topMigrationSites = [...sites]
    .sort(
      (left, right) =>
        right.tariffAnalysis.currentAnnualCost -
        right.tariffAnalysis.optimizedAnnualCost -
        (left.tariffAnalysis.currentAnnualCost - left.tariffAnalysis.optimizedAnnualCost),
    )
    .slice(0, 10)

  const distribution = Array.from({ length: 8 }, (_, index) => {
    const slice = sites.slice(index * Math.ceil(sites.length / 8), (index + 1) * Math.ceil(sites.length / 8))
    const currentAverage = slice.reduce((sum, site) => sum + site.effectiveCostPerKwh, 0) / Math.max(slice.length, 1)
    const optimizedAverage =
      slice.reduce((sum, site) => sum + site.tariffAnalysis.optimizedEffectiveCostPerKwh, 0) / Math.max(slice.length, 1)

    return {
      bucket: `P${index + 1}`,
      currentAverage,
      optimizedAverage,
    }
  })

  const scatterData = sites.slice(0, 28).map((site) => ({
    x: site.effectiveCostPerKwh,
    y: site.tariffAnalysis.optimizedEffectiveCostPerKwh,
    z: site.priorityScore,
    label: site.siteId,
  }))

  const selectedTariff = selectedSite?.tariffAnalysis.options.find(
    (option) => option.name === selectedSite.tariffAnalysis.recommendedTariff,
  )

  if (!selectedSite) {
    return null
  }

  return (
    <section id="tariff-optimizer" className="scroll-mt-28 pt-20">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Tariff Optimizer</p>
          <h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">Benchmark alternative synthetic tariff structures against each site.</h2>
        </div>
        <div className="flex items-center gap-3">
          <Badge label={selectedSite.siteId} tone="danger" />
          <select
            value={selectedSite.siteId}
            onChange={(event) => {
              const nextSite = sites.find((site) => site.siteId === event.target.value)
              if (nextSite) {
                onSelectSite(nextSite)
              }
            }}
            className="rounded-full border border-white/10 bg-black/35 px-4 py-3 text-sm text-slate-100 outline-none"
          >
            {sites.slice(0, 40).map((site) => (
              <option key={site.siteId} value={site.siteId}>
                {site.siteId} • {site.city}, {site.state}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.86fr_1.14fr]">
        <div className="space-y-6">
          <ChartCard title="Selected Site" subtitle={`${selectedSite.city}, ${selectedSite.state} • ${selectedSite.utilityProvider}`}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Current annual cost</p>
                <p className="mt-3 font-display text-3xl text-white">{formatCompactCurrency(selectedSite.tariffAnalysis.currentAnnualCost)}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Optimized annual cost</p>
                <p className="mt-3 font-display text-3xl text-white">{formatCompactCurrency(selectedSite.tariffAnalysis.optimizedAnnualCost)}</p>
              </div>
            </div>
            <p className="mt-5 rounded-3xl border border-signal/20 bg-signal/8 p-5 text-sm leading-7 text-slate-200">
              Site {selectedSite.siteId} should be evaluated for {selectedSite.tariffAnalysis.recommendedTariff} migration, with estimated annual
              savings of {formatCurrency(selectedSite.tariffAnalysis.currentAnnualCost - selectedSite.tariffAnalysis.optimizedAnnualCost)} driven by
              lower off-peak charging costs and reduced effective cost per kWh.
            </p>
          </ChartCard>

          <ChartCard title="Top Tariff Migration Opportunities" subtitle="Sites where modeled tariff changes produce the largest annual savings.">
            <div className="space-y-3">
              {topMigrationSites.map((site) => (
                <button
                  key={site.siteId}
                  onClick={() => onSelectSite(site)}
                  className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-left transition hover:border-signal/30 hover:bg-white/[0.03]"
                >
                  <div>
                    <p className="font-mono text-sm text-white">{site.siteId}</p>
                    <p className="mt-1 text-sm text-slate-400">
                      {site.city}, {site.state} • {site.tariffAnalysis.recommendedTariff}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-white">
                      {formatCompactCurrency(site.tariffAnalysis.currentAnnualCost - site.tariffAnalysis.optimizedAnnualCost)}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">annual savings</p>
                  </div>
                </button>
              ))}
            </div>
          </ChartCard>
        </div>

        <div className="space-y-6">
          <ChartCard title="Tariff Comparison by Site" subtitle="Current annual cost versus each alternative tariff for the selected site.">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={selectedSite.tariffAnalysis.options}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Math.round(value / 1000)}k`} />
                  <Tooltip
                    contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                    formatter={(value) => formatCurrency(Number(value ?? 0))}
                  />
                  <Bar dataKey="annualCost" radius={[10, 10, 0, 0]}>
                    {selectedSite.tariffAnalysis.options.map((option) => (
                      <Cell
                        key={option.name}
                        fill={option.name === selectedSite.tariffAnalysis.recommendedTariff ? 'rgba(232,33,39,0.9)' : 'rgba(255,255,255,0.24)'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            {selectedTariff ? (
              <p className="mt-4 text-sm leading-7 text-slate-400">
                Recommended tariff: <span className="text-white">{selectedTariff.name}</span>. Risk note: {selectedTariff.riskNote}
              </p>
            ) : null}
          </ChartCard>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Effective Cost Distribution" subtitle="Average current versus optimized effective cost per kWh across ranked site buckets.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distribution}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="bucket" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Number(value).toFixed(2)}`} />
                    <Tooltip
                      contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                      formatter={(value) => `$${Number(value ?? 0).toFixed(3)}/kWh`}
                    />
                    <Bar dataKey="currentAverage" fill="rgba(255,255,255,0.28)" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="optimizedAverage" fill="rgba(232,33,39,0.85)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard title="Current vs Optimized Scatter" subtitle="Each point shows where tariff selection shifts site-level effective cost.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="x" name="Current" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <YAxis dataKey="y" name="Optimized" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                      formatter={(value) => `$${Number(value ?? 0).toFixed(3)}/kWh`}
                      labelFormatter={() => ''}
                    />
                    <Scatter data={scatterData} fill="rgba(232,33,39,0.75)" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>
        </div>
      </div>
    </section>
  )
}
