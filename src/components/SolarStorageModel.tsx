import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts'
import { Battery, Coins, Landmark, SunMedium } from 'lucide-react'
import { ChartCard } from './ChartCard'
import { MetricCard } from './MetricCard'
import { Slider } from './Slider'
import type { Site, SolarModelInputs } from '../types/site'
import { formatCompactCurrency, formatCurrency, formatNumber } from '../utils/formatters'

interface SolarStorageModelProps {
  sites: Site[]
  inputs: SolarModelInputs
  onChange: (nextInputs: SolarModelInputs) => void
}

export const SolarStorageModel = ({ sites, inputs, onChange }: SolarStorageModelProps) => {
  const bestPaybackSite = [...sites].sort((left, right) => left.solarStorageModel.paybackPeriodYears - right.solarStorageModel.paybackPeriodYears)[0]
  const largestSavingsSite = [...sites].sort((left, right) => right.solarStorageModel.fiveYearNetSavings - left.solarStorageModel.fiveYearNetSavings)[0]
  const highestOffsetSite = [...sites].sort((left, right) => right.solarStorageModel.estimatedIncentiveOffset - left.solarStorageModel.estimatedIncentiveOffset)[0]
  const highestDemandReductionSite = [...sites].sort((left, right) => right.solarStorageModel.demandChargeReduction - left.solarStorageModel.demandChargeReduction)[0]

  const paybackData = [...sites]
    .filter((site) => site.solarStorageModel.fiveYearNetSavings > 0)
    .sort((left, right) => left.solarStorageModel.paybackPeriodYears - right.solarStorageModel.paybackPeriodYears)
    .slice(0, 10)
    .map((site) => ({
      siteId: site.siteId,
      payback: site.solarStorageModel.paybackPeriodYears,
    }))

  const netSavingsData = [...sites]
    .sort((left, right) => right.solarStorageModel.fiveYearNetSavings - left.solarStorageModel.fiveYearNetSavings)
    .slice(0, 10)
    .map((site) => ({
      siteId: site.siteId,
      netSavings: site.solarStorageModel.fiveYearNetSavings,
    }))

  const capexScatter = sites.slice(0, 30).map((site) => ({
    x: site.solarStorageModel.netCapex,
    y: site.solarStorageModel.fiveYearNetSavings,
    z: site.priorityScore,
  }))

  const demandReductionData = [...sites]
    .sort((left, right) => right.solarStorageModel.demandChargeReduction - left.solarStorageModel.demandChargeReduction)
    .slice(0, 8)
    .map((site) => ({
      siteId: site.siteId,
      reduction: site.solarStorageModel.demandChargeReduction,
    }))

  return (
    <section id="solar-storage" className="scroll-mt-28 pt-20">
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Solar + Storage</p>
        <h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">Model solar and storage payback under adjustable capital and savings assumptions.</h2>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
        <div className="space-y-6">
          <ChartCard title="Scenario Controls" subtitle="Adjust the capital stack and demand savings assumptions to see rankings move in real time.">
            <div className="space-y-4">
              <Slider label="Solar Cost per kW" value={inputs.solarCostPerKw} min={1100} max={2600} step={25} prefix="$" onChange={(value) => onChange({ ...inputs, solarCostPerKw: value })} />
              <Slider label="Battery Cost per kWh" value={inputs.batteryCostPerKwh} min={280} max={900} step={10} prefix="$" onChange={(value) => onChange({ ...inputs, batteryCostPerKwh: value })} />
              <Slider label="Incentive Percentage" value={inputs.incentivePercentage} min={5} max={55} suffix="%" onChange={(value) => onChange({ ...inputs, incentivePercentage: value })} />
              <Slider
                label="Demand Charge Reduction"
                value={inputs.demandChargeReductionPercent}
                min={5}
                max={45}
                suffix="%"
                onChange={(value) => onChange({ ...inputs, demandChargeReductionPercent: value })}
              />
              <Slider label="Discount Rate" value={inputs.discountRate} min={3} max={14} suffix="%" onChange={(value) => onChange({ ...inputs, discountRate: value })} />
            </div>
          </ChartCard>

          <div className="grid gap-4 sm:grid-cols-2">
            {bestPaybackSite ? (
              <MetricCard
                icon={SunMedium}
                title="Best Payback"
                value={`${bestPaybackSite.solarStorageModel.paybackPeriodYears.toFixed(1)} yrs`}
                description={`${bestPaybackSite.siteId} leads on simple payback with strong solar fit and incentive capture.`}
              />
            ) : null}
            {largestSavingsSite ? (
              <MetricCard
                icon={Landmark}
                title="Largest 5-Year Savings"
                value={formatCompactCurrency(largestSavingsSite.solarStorageModel.fiveYearNetSavings)}
                description={`${largestSavingsSite.siteId} produces the highest modeled five-year net savings under the active assumptions.`}
              />
            ) : null}
            {highestOffsetSite ? (
              <MetricCard
                icon={Coins}
                title="Highest Incentive Offset"
                value={formatCompactCurrency(highestOffsetSite.solarStorageModel.estimatedIncentiveOffset)}
                description={`${highestOffsetSite.siteId} captures the largest modeled incentive contribution to CapEx.`}
              />
            ) : null}
            {highestDemandReductionSite ? (
              <MetricCard
                icon={Battery}
                title="Highest Demand Reduction"
                value={formatCurrency(highestDemandReductionSite.solarStorageModel.demandChargeReduction)}
                description={`${highestDemandReductionSite.siteId} shows the strongest monthly demand-charge reduction potential.`}
              />
            ) : null}
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Top 10 Payback Periods" subtitle="Lower is better. Ranked among sites with positive five-year value.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={paybackData} layout="vertical">
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <YAxis type="category" dataKey="siteId" tick={{ fill: '#94A3B8', fontSize: 12 }} width={72} />
                    <Tooltip
                      contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                      formatter={(value) => `${Number(value ?? 0).toFixed(1)} years`}
                    />
                    <Bar dataKey="payback" fill="rgba(232,33,39,0.85)" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard title="5-Year Net Savings" subtitle="Highest NPV-style value under the current assumptions.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={netSavingsData} layout="vertical">
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`} />
                    <YAxis type="category" dataKey="siteId" tick={{ fill: '#94A3B8', fontSize: 12 }} width={72} />
                    <Tooltip
                      contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                      formatter={(value) => formatCurrency(Number(value ?? 0))}
                    />
                    <Bar dataKey="netSavings" fill="rgba(255,255,255,0.28)" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="CapEx vs Savings Scatter" subtitle="Compare net CapEx with five-year net savings across the leading candidate set.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="x" tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`} />
                    <YAxis dataKey="y" tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`} />
                    <Tooltip
                      contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                      formatter={(value) => formatCurrency(Number(value ?? 0))}
                    />
                    <Scatter data={capexScatter} fill="rgba(232,33,39,0.75)" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard title="Demand Charge Reduction Potential" subtitle="Modeled monthly demand-charge savings from storage-enabled peak shaving.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={demandReductionData}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="siteId" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`} />
                    <Tooltip
                      contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                      formatter={(value) => formatCurrency(Number(value ?? 0))}
                    />
                    <Bar dataKey="reduction" fill="rgba(232,33,39,0.85)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <ChartCard title="Investment Thesis" subtitle="Portfolio-level interpretation of the current scenario.">
            <p className="text-sm leading-8 text-slate-200">
              Prioritize Southwest high-demand sites with strong solar feasibility, high peak-demand charges, and available incentives. These
              sites show the fastest payback and strongest operating cost reduction under the current installed-cost and incentive assumptions.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Scenario Solar Cost</p>
                <p className="mt-2 font-mono text-white">{formatCurrency(inputs.solarCostPerKw)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Scenario Battery Cost</p>
                <p className="mt-2 font-mono text-white">{formatCurrency(inputs.batteryCostPerKwh)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Demand Reduction Assumption</p>
                <p className="mt-2 font-mono text-white">{formatNumber(inputs.demandChargeReductionPercent)}%</p>
              </div>
            </div>
          </ChartCard>
        </div>
      </div>
    </section>
  )
}
