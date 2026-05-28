import type { ExecutiveMemoData, PriorityWeights, Site, SiteIncentiveOpportunity } from '../types/site'

interface MemoContext {
  sites: Site[]
  weights: PriorityWeights
  queue: SiteIncentiveOpportunity[]
}

export const generateExecutiveMemo = ({ sites, weights, queue }: MemoContext): ExecutiveMemoData => {
  const topSites = sites.slice(0, 5).map((site) => ({
    siteId: site.siteId,
    siteName: `${site.city}, ${site.state}`,
    action: site.recommendedAction,
    annualSavings: site.estimatedAnnualSavings,
  }))

  const totalSavings = Math.round(sites.slice(0, 20).reduce((sum, site) => sum + site.estimatedAnnualSavings, 0))
  const solarCandidates = sites.filter((site) => site.recommendedAction === 'Solar + Storage Candidate').slice(0, 3)
  const tariffCandidates = sites.filter((site) => site.recommendedAction === 'Tariff Migration Review').slice(0, 3)
  const urgentQueue = queue.slice(0, 3)

  const keyFindings = [
    `${sites.filter((site) => site.priorityCategory === 'Immediate Action').length} sites score in the Immediate Action band under the current weighting profile.`,
    `Tariff migration and demand-charge mitigation together account for the largest near-term savings in the current portfolio view.`,
    `${solarCandidates.length > 0 ? solarCandidates[0].siteId : sites[0]?.siteId} leads the distributed energy case on payback, while ${tariffCandidates.length > 0 ? tariffCandidates[0].siteId : sites[1]?.siteId} leads the tariff case.`,
  ]

  const recommendedPortfolio = `Prioritize a blended portfolio: tariff optimization at ${tariffCandidates
    .map((site) => site.siteId)
    .slice(0, 2)
    .join(' and ') || 'the leading high-cost sites'}, solar plus storage deployment at ${solarCandidates
    .map((site) => site.siteId)
    .slice(0, 2)
    .join(' and ') || 'the leading Southwest candidates'}, and accelerated application work for ${urgentQueue
    .map((entry) => `${entry.siteId} / ${entry.programName}`)
    .slice(0, 2)
    .join('; ') || 'the highest expected-value grants'}.`

  const solarStorageRecommendation = solarCandidates.length
    ? `Advance detailed feasibility for ${solarCandidates
        .map((site) => site.siteId)
        .join(', ')}, where high solar fit, strong demand-charge exposure, and capital incentives combine for the fastest modeled paybacks.`
    : 'Maintain solar and storage as a secondary lever until more high-fit sites appear under the current filter set.'

  const incentiveRecommendation = urgentQueue.length
    ? `Move ${urgentQueue
        .map((entry) => `${entry.siteId} (${entry.programName})`)
        .join(', ')} into immediate application work because expected value and deadline urgency are both elevated.`
    : 'No incentive opportunities clear the current priority threshold under the active filters.'

  const risks = [
    'Tariff savings depend on the modeled off-peak utilization split and should be validated against interval data before migration.',
    'Solar and storage outcomes are sensitive to installed cost assumptions, incentive capture, and achievable demand-charge reduction.',
    'Application timing risk increases sharply for programs with deadlines inside the next 60 days.',
  ]

  const actionPlan30 = [
    'Validate interval data for the top tariff and demand-charge candidates.',
    'Open incentive application workstreams for the top-ranked program queue.',
    'Confirm utility constraints and site readiness for the first-wave solar/storage candidates.',
  ]

  const actionPlan60 = [
    'Complete tariff migration business cases and utility outreach for the first tranche.',
    'Issue solar/storage concept packages with capex, incentive stack, and payback sensitivity.',
    'Stand up a recurring executive dashboard review for savings realization and application status.',
  ]

  const actionPlan90 = [
    'Finalize negotiated tariff moves and operational peak-management pilots.',
    'Submit major grant packages and convert awarded opportunities into deployment schedules.',
    'Baseline realized run-rate savings against the prioritized portfolio and refresh ranking weights as new data lands.',
  ]

  const plainText = [
    'Supercharger Cost Reduction Command Center',
    '',
    'Situation',
    'Portfolio review of synthetic Supercharger operating costs to identify tariff, solar/storage, incentive, and operational opportunities.',
    '',
    'Key Findings',
    ...keyFindings.map((item) => `- ${item}`),
    '',
    'Recommended Portfolio',
    recommendedPortfolio,
    '',
    'Top 5 Sites',
    ...topSites.map((site) => `- ${site.siteId} | ${site.siteName} | ${site.action} | Annual savings ${site.annualSavings.toLocaleString()}`),
    '',
    `Estimated annual savings: ${totalSavings.toLocaleString()}`,
    `Solar/storage recommendation: ${solarStorageRecommendation}`,
    `Incentive recommendation: ${incentiveRecommendation}`,
    '',
    'Risks',
    ...risks.map((item) => `- ${item}`),
    '',
    '30 / 60 / 90 Day Action Plan',
    '30 days',
    ...actionPlan30.map((item) => `- ${item}`),
    '60 days',
    ...actionPlan60.map((item) => `- ${item}`),
    '90 days',
    ...actionPlan90.map((item) => `- ${item}`),
    '',
    `Active weights: Savings ${weights.annualSavings}, Incentives ${weights.incentiveValue}, Solar/Storage ${weights.solarStorageFit}, Demand ${weights.demandChargeReduction}, Utilization ${weights.utilizationImportance}, Complexity ${weights.implementationComplexity}`,
    'Synthetic portfolio project. Not affiliated with Tesla. No real Tesla data used.',
  ].join('\n')

  return {
    title: 'Cost Reduction Portfolio Memo',
    situation:
      'Synthetic EV charging infrastructure review focused on where a charging cost reduction team should prioritize action first.',
    keyFindings,
    recommendedPortfolio,
    topSites,
    estimatedAnnualSavings: totalSavings,
    solarStorageRecommendation,
    incentiveRecommendation,
    risks,
    actionPlan30,
    actionPlan60,
    actionPlan90,
    plainText,
  }
}
