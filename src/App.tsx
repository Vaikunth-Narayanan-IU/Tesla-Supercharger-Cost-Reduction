import { AnimatePresence } from 'framer-motion'
import { useDeferredValue, useEffect, useState } from 'react'
import { AppShell } from './components/AppShell'
import { ExecutiveMemo } from './components/ExecutiveMemo'
import { Footer } from './components/Footer'
import { HeroCommandCenter } from './components/HeroCommandCenter'
import { IncentiveTracker } from './components/IncentiveTracker'
import { LoadingIntro } from './components/LoadingIntro'
import { Methodology } from './components/Methodology'
import { NetworkCostsSection } from './components/NetworkCostsSection'
import { PriorityEngine } from './components/PriorityEngine'
import { SiteDrawer } from './components/SiteDrawer'
import { SolarStorageModel } from './components/SolarStorageModel'
import { TariffOptimizer } from './components/TariffOptimizer'
import { generateSites } from './data/generateSites'
import { incentivePrograms } from './data/incentivePrograms'
import type { ExecutiveMemoData } from './types/site'
import { generateExecutiveMemo } from './utils/memoGenerator'
import { buildPortfolio, defaultPriorityWeights, defaultSolarInputs } from './utils/scoring'

const baseSites = generateSites()

const sections = [
  { id: 'command-center', label: 'Command Center' },
  { id: 'network-costs', label: 'Network Costs' },
  { id: 'tariff-optimizer', label: 'Tariff Optimizer' },
  { id: 'solar-storage', label: 'Solar + Storage' },
  { id: 'incentives', label: 'Incentives' },
  { id: 'priority-engine', label: 'Priority Engine' },
  { id: 'executive-memo', label: 'Executive Memo' },
  { id: 'methodology', label: 'Methodology' },
]

interface Filters {
  search: string
  state: string
  region: string
  priorityCategory: string
  utilityProvider: string
  recommendedAction: string
}

const defaultFilters: Filters = {
  search: '',
  state: 'All',
  region: 'All',
  priorityCategory: 'All',
  utilityProvider: 'All',
  recommendedAction: 'All',
}

function App() {
  const [isBooting, setIsBooting] = useState(true)
  const [filters, setFilters] = useState<Filters>(defaultFilters)
  const [solarInputs, setSolarInputs] = useState(defaultSolarInputs)
  const [priorityWeights, setPriorityWeights] = useState(defaultPriorityWeights)
  const [selectedSiteId, setSelectedSiteId] = useState<string | undefined>()
  const [drawerSiteId, setDrawerSiteId] = useState<string | null>(null)
  const [activeSection, setActiveSection] = useState(sections[0].id)
  const [isMemoVisible, setIsMemoVisible] = useState(false)

  const deferredSearch = useDeferredValue(filters.search)
  const portfolio = buildPortfolio(baseSites, incentivePrograms, solarInputs, priorityWeights)
  const filteredSites = portfolio.filter((site) => {
    const matchesSearch =
      deferredSearch.trim().length === 0
        ? true
        : `${site.siteId} ${site.siteName} ${site.city} ${site.utilityProvider}`.toLowerCase().includes(deferredSearch.toLowerCase())

    return (
      matchesSearch &&
      (filters.state === 'All' || site.state === filters.state) &&
      (filters.region === 'All' || site.region === filters.region) &&
      (filters.priorityCategory === 'All' || site.priorityCategory === filters.priorityCategory) &&
      (filters.utilityProvider === 'All' || site.utilityProvider === filters.utilityProvider) &&
      (filters.recommendedAction === 'All' || site.recommendedAction === filters.recommendedAction)
    )
  })

  const visibleSites = filteredSites.length > 0 ? filteredSites : portfolio
  const applicationQueue = visibleSites
    .flatMap((site) => site.incentiveOpportunities)
    .sort((left, right) => right.queueScore - left.queueScore)
  const selectedSite = visibleSites.find((site) => site.siteId === selectedSiteId) ?? visibleSites[0]
  const drawerSite = portfolio.find((site) => site.siteId === drawerSiteId) ?? null
  const memo: ExecutiveMemoData | null = isMemoVisible
    ? generateExecutiveMemo({ sites: visibleSites, weights: priorityWeights, queue: applicationQueue })
    : null

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsBooting(false), 1700)
    return () => window.clearTimeout(timeout)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0]

        if (visibleEntry?.target.id) {
          setActiveSection(visibleEntry.target.id)
        }
      },
      {
        rootMargin: '-18% 0px -54% 0px',
        threshold: [0.2, 0.4, 0.7],
      },
    )

    sections.forEach((section) => {
      const element = document.getElementById(section.id)
      if (element) {
        observer.observe(element)
      }
    })

    return () => observer.disconnect()
  }, [])

  const filterOptions = {
    states: [...new Set(portfolio.map((site) => site.state))],
    regions: [...new Set(portfolio.map((site) => site.region))],
    priorities: [...new Set(portfolio.map((site) => site.priorityCategory))],
    utilities: [...new Set(portfolio.map((site) => site.utilityProvider))],
    actions: [...new Set(portfolio.map((site) => site.recommendedAction))],
  }

  const handleNavigate = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <AnimatePresence>{isBooting ? <LoadingIntro /> : null}</AnimatePresence>

      <AppShell sections={sections} activeSection={activeSection} onNavigate={handleNavigate}>
        {filteredSites.length === 0 ? (
          <div className="mb-8 rounded-[28px] border border-amber-400/20 bg-amber-400/8 px-5 py-4 text-sm text-amber-100">
            No sites matched the current filters. The dashboard is temporarily showing the full portfolio until the filter set is widened.
          </div>
        ) : null}

        <HeroCommandCenter sites={visibleSites} onNavigate={handleNavigate} />

        <NetworkCostsSection
          sites={visibleSites}
          filters={filters}
          onChangeFilters={setFilters}
          filterOptions={filterOptions}
          selectedSiteId={selectedSite?.siteId}
          onSelectSite={(site) => {
            setSelectedSiteId(site.siteId)
            setDrawerSiteId(site.siteId)
          }}
        />

        <TariffOptimizer
          sites={visibleSites}
          selectedSiteId={selectedSite?.siteId}
          onSelectSite={(site) => {
            setSelectedSiteId(site.siteId)
          }}
        />

        <SolarStorageModel sites={visibleSites} inputs={solarInputs} onChange={setSolarInputs} />

        <IncentiveTracker sites={visibleSites} queue={applicationQueue} programs={incentivePrograms} />

        <PriorityEngine
          sites={visibleSites}
          weights={priorityWeights}
          onChange={setPriorityWeights}
          onSelectSite={(site) => {
            setSelectedSiteId(site.siteId)
          }}
        />

        <ExecutiveMemo
          memo={memo}
          onGenerate={() => setIsMemoVisible(true)}
        />

        <Methodology />
        <Footer />
      </AppShell>

      <SiteDrawer site={drawerSite} onClose={() => setDrawerSiteId(null)} />
    </>
  )
}

export default App
