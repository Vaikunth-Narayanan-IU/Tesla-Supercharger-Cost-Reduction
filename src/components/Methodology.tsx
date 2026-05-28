import { ChartCard } from './ChartCard'

export const Methodology = () => {
  return (
    <section id="methodology" className="scroll-mt-28 pt-20">
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Methodology</p>
        <h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">How the synthetic model works and why it aligns to a charging cost reduction role.</h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Synthetic Data Generation" subtitle="Deterministic site archetypes across 12 states and more than 200 sites.">
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            <p>Site metrics are generated deterministically in TypeScript using state-level utility, rate, solar, and incentive biases.</p>
            <p>Archetypes include high-cost urban California, high-demand corridors, solar-friendly Southwest sites, incentive-rich Northeast sites, rural low-utilization sites, grid-constrained sites, and stable baseline sites.</p>
          </div>
        </ChartCard>

        <ChartCard title="Cost and Optimization Logic" subtitle="Monthly bill, tariff, solar/storage, and incentive calculations are modeled in dedicated utilities.">
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            <p>Monthly bill = monthly kWh x energy rate + peak demand kW x demand charge + fixed fee.</p>
            <p>Tariff alternatives reprice volumetric energy, demand exposure, and fixed fees based on off-peak share, solar fit, and load volatility.</p>
            <p>Solar plus storage scenarios estimate recommended system size, incentive offset, demand charge reduction, payback, and five-year net savings under user-controlled assumptions.</p>
          </div>
        </ChartCard>

        <ChartCard title="Priority Scoring and Expected Value" subtitle="Transparent weighting model with live controls.">
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            <p>Priority score weights annual savings potential, incentive value, solar/storage fit, demand charge reduction, utilization importance, and subtracts implementation complexity.</p>
            <p>Incentive queue ranking uses expected value, deadline urgency, and implementation readiness to simulate a realistic application triage process.</p>
          </div>
        </ChartCard>

        <ChartCard title="Limitations and Role Relevance" subtitle="This is a portfolio simulation, not a production operating model.">
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            <p>This project was designed to mirror the analytical responsibilities of a Charging Cost Reduction team: identifying run-rate savings, benchmarking tariffs, modeling solar/storage economics, tracking incentive opportunities, and translating analysis into clear recommendations.</p>
            <p>Limitations: no real interval load data, no utility tariff sheets, no engineering interconnection studies, and no real project financials.</p>
            <p>Synthetic portfolio project. Not affiliated with Tesla. No real Tesla data used.</p>
          </div>
        </ChartCard>
      </div>
    </section>
  )
}
