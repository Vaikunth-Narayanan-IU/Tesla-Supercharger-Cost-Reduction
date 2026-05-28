import { Search, SlidersHorizontal } from 'lucide-react'

interface Filters {
  search: string
  state: string
  region: string
  priorityCategory: string
  utilityProvider: string
  recommendedAction: string
}

interface FilterPanelProps {
  filters: Filters
  onChange: (nextFilters: Filters) => void
  options: {
    states: string[]
    regions: string[]
    priorities: string[]
    utilities: string[]
    actions: string[]
  }
}

const selectBaseClass =
  'w-full rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-signal/40'

export const FilterPanel = ({ filters, onChange, options }: FilterPanelProps) => {
  const update = (key: keyof Filters, value: string) => onChange({ ...filters, [key]: value })

  return (
    <div className="rounded-[30px] border border-white/10 bg-white/[0.04] p-5 shadow-panel backdrop-blur">
      <div className="mb-5 flex items-center gap-3">
        <span className="rounded-2xl border border-white/10 bg-white/5 p-3 text-signal">
          <SlidersHorizontal className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Network Filters</p>
          <p className="mt-1 text-sm text-slate-300">Search and slice the synthetic portfolio before generating recommendations.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        <label className="xl:col-span-2">
          <span className="mb-2 block text-xs uppercase tracking-[0.22em] text-slate-500">Search</span>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={filters.search}
              onChange={(event) => update('search', event.target.value)}
              placeholder="Site ID, city, utility"
              className="w-full rounded-2xl border border-white/10 bg-black/35 py-3 pl-11 pr-4 text-sm text-slate-100 outline-none transition focus:border-signal/40"
            />
          </div>
        </label>

        <label>
          <span className="mb-2 block text-xs uppercase tracking-[0.22em] text-slate-500">State</span>
          <select value={filters.state} onChange={(event) => update('state', event.target.value)} className={selectBaseClass}>
            <option value="All">All states</option>
            {options.states.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-2 block text-xs uppercase tracking-[0.22em] text-slate-500">Region</span>
          <select value={filters.region} onChange={(event) => update('region', event.target.value)} className={selectBaseClass}>
            <option value="All">All regions</option>
            {options.regions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-2 block text-xs uppercase tracking-[0.22em] text-slate-500">Priority</span>
          <select
            value={filters.priorityCategory}
            onChange={(event) => update('priorityCategory', event.target.value)}
            className={selectBaseClass}
          >
            <option value="All">All priorities</option>
            {options.priorities.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-2 block text-xs uppercase tracking-[0.22em] text-slate-500">Utility</span>
          <select value={filters.utilityProvider} onChange={(event) => update('utilityProvider', event.target.value)} className={selectBaseClass}>
            <option value="All">All utilities</option>
            {options.utilities.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="md:col-span-2 xl:col-span-2">
          <span className="mb-2 block text-xs uppercase tracking-[0.22em] text-slate-500">Recommended Action</span>
          <select
            value={filters.recommendedAction}
            onChange={(event) => update('recommendedAction', event.target.value)}
            className={selectBaseClass}
          >
            <option value="All">All actions</option>
            {options.actions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}
