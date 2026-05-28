import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from './ChartCard'
import { Badge } from './Badge'
import type { IncentiveProgram, Site, SiteIncentiveOpportunity } from '../types/site'
import { formatCompactCurrency, formatCurrency, formatPercent } from '../utils/formatters'

interface IncentiveTrackerProps {
  sites: Site[]
  queue: SiteIncentiveOpportunity[]
  programs: IncentiveProgram[]
}

const statusPercent: Record<SiteIncentiveOpportunity['status'], number> = {
  'Not Started': 20,
  'In Progress': 55,
  Submitted: 78,
  Awarded: 100,
  'Not Eligible': 0,
}

export const IncentiveTracker = ({ sites, queue, programs }: IncentiveTrackerProps) => {
  const expectedValueByProgram = programs.map((program) => {
    const matches = queue.filter((entry) => entry.programName === program.programName)
    return {
      programName: program.programName,
      expectedValue: matches.reduce((sum, entry) => sum + entry.expectedValue, 0),
      eligibleSites: matches.length,
      avgStatusPercent:
        matches.reduce((sum, entry) => sum + statusPercent[entry.status], 0) / Math.max(matches.length, 1),
    }
  })

  const stateEligibility = [...new Set(sites.map((site) => site.state))]
    .map((state) => ({
      state,
      eligibleSites: sites.filter((site) => site.state === state && site.eligiblePrograms.length > 0).length,
    }))
    .sort((left, right) => right.eligibleSites - left.eligibleSites)

  const urgencyData = queue.slice(0, 8).map((entry) => ({
    label: `${entry.siteId} / ${entry.programName.split(' ')[0]}`,
    urgency: entry.deadlineUrgency,
  }))

  return (
    <section id="incentives" className="scroll-mt-28 pt-20">
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Incentives + Grant Tracker</p>
        <h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">Translate eligibility into an application queue with expected value and urgency.</h2>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <div className="space-y-6">
          <div className="grid gap-4">
            {expectedValueByProgram.map((program) => (
              <div key={program.programName} className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5 shadow-panel backdrop-blur">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">{program.programName}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {programs.find((item) => item.programName === program.programName)?.strategicNotes}
                    </p>
                  </div>
                  <Badge label={`${program.eligibleSites} sites`} tone="warning" />
                </div>
                <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
                  <span>Expected portfolio value</span>
                  <span>{formatCompactCurrency(program.expectedValue)}</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/8">
                  <div className="h-full rounded-full bg-gradient-to-r from-signal to-rose-300" style={{ width: `${program.avgStatusPercent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Expected Value by Program" subtitle="Aggregate modeled expected value across eligible applications.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={expectedValueByProgram}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="programName" hide />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`} />
                    <Tooltip
                      contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }}
                      formatter={(value) => formatCurrency(Number(value ?? 0))}
                      labelFormatter={(label) => String(label)}
                    />
                    <Bar dataKey="expectedValue" fill="rgba(232,33,39,0.85)" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard title="Deadline Urgency" subtitle="Programs and sites where near-term submission timing deserves attention first.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={urgencyData} layout="vertical">
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <YAxis type="category" dataKey="label" tick={{ fill: '#94A3B8', fontSize: 12 }} width={92} />
                    <Tooltip contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }} />
                    <Bar dataKey="urgency" fill="rgba(255,255,255,0.28)" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="State Eligibility Summary" subtitle="How many sites in each state currently match at least one incentive program.">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stateEligibility}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="state" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <Tooltip contentStyle={{ background: '#080A0F', border: '1px solid rgba(255,255,255,0.1)' }} />
                    <Bar dataKey="eligibleSites" fill="rgba(232,33,39,0.85)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard title="Tracker Notes" subtitle="Status definitions used for the synthetic application queue.">
              <div className="space-y-3 text-sm leading-7 text-slate-300">
                <p>Statuses: Not Started, In Progress, Submitted, Awarded, Not Eligible.</p>
                <p>
                  Queue ordering uses expected value, deadline urgency, site priority, and implementation readiness to mirror how an operating
                  team would manage a grant funnel.
                </p>
                <p>Synthetic portfolio project. Not affiliated with Tesla. No real Tesla data used.</p>
              </div>
            </ChartCard>
          </div>
        </div>
      </div>

      <ChartCard
        title="Application Priority Queue"
        subtitle="The highest-value applications under the current site filter and scoring context."
        className="mt-6"
      >
        <div className="overflow-x-auto">
          <table className="min-w-[1100px] w-full">
            <thead>
              <tr className="border-b border-white/10 text-left text-[11px] uppercase tracking-[0.24em] text-slate-500">
                <th className="px-3 py-3">Site</th>
                <th className="px-3 py-3">Program</th>
                <th className="px-3 py-3">Expected Value</th>
                <th className="px-3 py-3">Deadline</th>
                <th className="px-3 py-3">Probability</th>
                <th className="px-3 py-3">Required Documents</th>
                <th className="px-3 py-3">Recommended Next Step</th>
              </tr>
            </thead>
            <tbody>
              {queue.slice(0, 12).map((entry) => (
                <tr key={`${entry.siteId}-${entry.programName}`} className="border-b border-white/6 text-sm text-slate-300">
                  <td className="px-3 py-4 font-mono text-white">{entry.siteId}</td>
                  <td className="px-3 py-4">{entry.programName}</td>
                  <td className="px-3 py-4">{formatCompactCurrency(entry.expectedValue)}</td>
                  <td className="px-3 py-4">{entry.deadline}</td>
                  <td className="px-3 py-4">{formatPercent(entry.probabilityOfAward * 100, 0)}</td>
                  <td className="px-3 py-4">{entry.requiredDocuments.slice(0, 2).join(' • ')}</td>
                  <td className="px-3 py-4">{entry.status === 'Not Started' ? 'Open application workstream' : 'Advance current package'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </section>
  )
}
