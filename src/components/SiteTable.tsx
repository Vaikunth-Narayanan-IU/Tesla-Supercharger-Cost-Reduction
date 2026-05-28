import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownUp } from 'lucide-react'
import { useState } from 'react'
import { Badge } from './Badge'
import type { Site } from '../types/site'
import { formatCompactCurrency, formatNumber } from '../utils/formatters'

interface SiteTableProps {
  sites: Site[]
  onSelectSite: (site: Site) => void
}

type SortKey =
  | 'siteId'
  | 'city'
  | 'numberOfStalls'
  | 'monthlyKwh'
  | 'peakDemandKw'
  | 'monthlyEnergyBill'
  | 'effectiveCostPerKwh'
  | 'priorityScore'

export const SiteTable = ({ sites, onSelectSite }: SiteTableProps) => {
  const [sortKey, setSortKey] = useState<SortKey>('priorityScore')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  const sortedSites = [...sites].sort((left, right) => {
    const leftValue = left[sortKey]
    const rightValue = right[sortKey]

    if (typeof leftValue === 'string' && typeof rightValue === 'string') {
      return sortDirection === 'asc' ? leftValue.localeCompare(rightValue) : rightValue.localeCompare(leftValue)
    }

    const numericLeft = Number(leftValue)
    const numericRight = Number(rightValue)
    return sortDirection === 'asc' ? numericLeft - numericRight : numericRight - numericLeft
  })

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'))
      return
    }

    setSortKey(key)
    setSortDirection(key === 'siteId' || key === 'city' ? 'asc' : 'desc')
  }

  const columns: Array<{ key: SortKey; label: string }> = [
    { key: 'siteId', label: 'Site ID' },
    { key: 'city', label: 'City / State' },
    { key: 'numberOfStalls', label: 'Stalls' },
    { key: 'monthlyKwh', label: 'Monthly kWh' },
    { key: 'peakDemandKw', label: 'Peak Demand' },
    { key: 'monthlyEnergyBill', label: 'Monthly Bill' },
    { key: 'effectiveCostPerKwh', label: 'Effective Cost/kWh' },
    { key: 'priorityScore', label: 'Priority Score' },
  ]

  return (
    <div className="overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.04] shadow-panel backdrop-blur">
      <div className="border-b border-white/10 px-5 py-4">
        <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Site Table</p>
        <p className="mt-2 text-sm text-slate-300">Sortable portfolio view. Select any row to open a detailed site profile.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[1200px] w-full">
          <thead className="bg-black/25">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-5 py-4 text-left text-[11px] uppercase tracking-[0.24em] text-slate-500">
                  <button className="inline-flex items-center gap-2" onClick={() => toggleSort(column.key)}>
                    {column.label}
                    <ArrowDownUp className="h-3.5 w-3.5" />
                  </button>
                </th>
              ))}
              <th className="px-5 py-4 text-left text-[11px] uppercase tracking-[0.24em] text-slate-500">Recommended Action</th>
              <th className="px-5 py-4 text-left text-[11px] uppercase tracking-[0.24em] text-slate-500">Payback</th>
              <th className="px-5 py-4 text-left text-[11px] uppercase tracking-[0.24em] text-slate-500">Incentive Status</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {sortedSites.map((site) => (
                <motion.tr
                  key={site.siteId}
                  layout
                  onClick={() => onSelectSite(site)}
                  className="cursor-pointer border-t border-white/6 transition hover:bg-white/[0.04]"
                >
                  <td className="px-5 py-4 font-mono text-sm text-white">{site.siteId}</td>
                  <td className="px-5 py-4 text-sm text-slate-300">
                    {site.city}, {site.state}
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-300">{formatNumber(site.numberOfStalls)}</td>
                  <td className="px-5 py-4 text-sm text-slate-300">{formatNumber(site.monthlyKwh)}</td>
                  <td className="px-5 py-4 text-sm text-slate-300">{formatNumber(site.peakDemandKw)} kW</td>
                  <td className="px-5 py-4 text-sm text-slate-300">{formatCompactCurrency(site.monthlyEnergyBill)}</td>
                  <td className="px-5 py-4 text-sm text-slate-300">${site.effectiveCostPerKwh.toFixed(3)}</td>
                  <td className="px-5 py-4 text-sm text-white">{site.priorityScore.toFixed(1)}</td>
                  <td className="px-5 py-4">
                    <Badge label={site.recommendedAction} tone={site.priorityCategory === 'Immediate Action' ? 'danger' : 'default'} />
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-300">{site.solarStorageModel.paybackPeriodYears.toFixed(1)} yrs</td>
                  <td className="px-5 py-4 text-sm text-slate-300">{site.currentIncentiveStatus}</td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  )
}
