import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from './ChartCard'
import { FilterPanel } from './FilterPanel'
import { SiteMap } from './SiteMap'
import { SiteTable } from './SiteTable'
import type { Site } from '../types/site'
import { formatCurrency } from '../utils/formatters'

interface Filters {
  search: string
  state: string
  region: string
  priorityCategory: string
  utilityProvider: string
  recommendedAction: string
}

interface NetworkCostsSectionProps {
  sites: Site[]
  filters: Filters
  onChangeFilters: (nextFilters: Filters) => void
  filterOptions: {
    states: string[]
    regions: string[]
    priorities: string[]
    utilities: string[]
    actions: string[]
  }
  selectedSiteId?: string
  onSelectSite: (site: Site) => void
}

export const NetworkCostsSection = ({
  sites,
  filters,
  onChangeFilters,
  filterOptions,
  selectedSiteId,
  onSelectSite,
}: NetworkCostsSectionProps) => {
  const spendByRegion = [...new Set(sites.map((site) => site.region))].map((region) => ({
    region,
    monthlySpend: sites.filter((site) => site.region === region).reduce((sum, site) => sum + site.monthlyEnergyBill, 0),
  }))

  const averageCostByState = [...new Set(sites.map((site) => site.state))]
    .map((state) => ({
      state,
      averageCost: sites.filter((site) => site.state === state).reduce((sum, site) => sum + site.effectiveCostPerKwh, 0) / Math.max(sites.filter((site) => site.state === state).length, 1),
    }))
    .sort((left, right) => right.averageCost - left.averageCost)

  const topCostSites = [...sites]
    .sort((left, right) => right.monthlyEnergyBill - left.monthlyEnergyBill)
    .slice(0, 10)
    .map((site) => ({
      siteId: site.siteId,
      monthlyBill: site.monthlyEnergyBill,
    }))

  const demandChargeExposure = [...new Set(sites.map((site) => site.state))]
    .map((state) => ({
      state,
      demandCharge: sites
        .filter((site) => site.state === state)
        .reduce((sum, site) => sum + site.peakDemandKw * site.demandChargePerKw, 0),
    }))
    .sort((left, right) => right.demandCharge - left.demandCharge)

  const regionalSavingsPotential = [...new Set(sites.map((site) => site.region))].map((region) => ({
    region,
    annualSavings: sites.filter((site) => site.region === region).reduce((sum, site) => sum + site.estimatedAnnualSavings, 0),
  }))

  const utilizationScatter = sites.slice(0, 32).map((site) => ({
    x: site.utilizationRate * 100,
    y: site.effectiveCostPerKwh,
    z: site.priorityScore,
    label: site.siteId,
  }))

  return (
    <section id="network-costs" className="scroll-mt-28 pt-20">
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Network Costs</p>
        <h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">Find where network spend, demand charge exposure, and priority intensity converge.</h2>
      </div>

      <FilterPanel filters={filters} onChange={onChangeFilters} options={filterOptions} />

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.12fr_0.88fr]">
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Total Monthly Spend by Region" subtitle="Roll up site bills into an executive regional spend view.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={spendByRegion}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="region" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`} />
                    <Tooltip
                      contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                      formatter={(value) => formatCurrency(Number(value ?? 0))}
                    />
                    <Bar dataKey="monthlySpend" fill="rgba(232,33,39,0.85)" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard title="Average Cost per kWh by State" subtitle="Compare energy cost intensity across the synthetic footprint.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={averageCostByState}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="state" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Number(value).toFixed(2)}`} />
                    <Tooltip
                      contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                      formatter={(value) => `$${Number(value ?? 0).toFixed(3)}/kWh`}
                    />
                    <Bar dataKey="averageCost" fill="rgba(255,255,255,0.28)" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <SiteMap sites={sites} selectedSiteId={selectedSiteId} onSelectSite={onSelectSite} />
        </div>

        <div className="space-y-6">
          <ChartCard title="Top 10 Highest-Cost Sites" subtitle="Monthly bill leaders often combine high volumetric spend with peak demand charges.">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCostSites} layout="vertical">
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`} />
                  <YAxis type="category" dataKey="siteId" tick={{ fill: '#94A3B8', fontSize: 12 }} width={72} />
                  <Tooltip
                    contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                    formatter={(value) => formatCurrency(Number(value ?? 0))}
                  />
                  <Bar dataKey="monthlyBill" fill="rgba(232,33,39,0.85)" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Demand Charge Exposure" subtitle="Total demand-charge spend by state.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={demandChargeExposure}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="state" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`} />
                    <Tooltip
                      contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                      formatter={(value) => formatCurrency(Number(value ?? 0))}
                    />
                    <Bar dataKey="demandCharge" fill="rgba(255,255,255,0.28)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard title="Regional Savings Potential" subtitle="Estimated annual savings concentration by region.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={regionalSavingsPotential}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="region" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`} />
                    <Tooltip
                      contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                      formatter={(value) => formatCurrency(Number(value ?? 0))}
                    />
                    <Bar dataKey="annualSavings" fill="rgba(232,33,39,0.85)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <ChartCard title="Utilization vs Effective Cost" subtitle="Identify sites with high cost intensity relative to how hard they are being used.">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="x" name="Utilization" tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `${Math.round(Number(value))}%`} />
                  <YAxis dataKey="y" name="Effective Cost" tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Number(value).toFixed(2)}`} />
                  <Tooltip
                    contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                    formatter={(value, name) =>
                      String(name) === 'Utilization' ? `${Math.round(Number(value ?? 0))}%` : `$${Number(value ?? 0).toFixed(3)}/kWh`
                    }
                  />
                  <Scatter data={utilizationScatter} fill="rgba(232,33,39,0.75)" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>

      <div className="mt-6">
        <SiteTable sites={sites} onSelectSite={onSelectSite} />
      </div>
    </section>
  )
}
