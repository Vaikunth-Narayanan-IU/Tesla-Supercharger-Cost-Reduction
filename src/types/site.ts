export type StateCode =
  | 'AZ'
  | 'CA'
  | 'CO'
  | 'FL'
  | 'GA'
  | 'IL'
  | 'MA'
  | 'NV'
  | 'NY'
  | 'OR'
  | 'TX'
  | 'WA'

export type PriorityCategory = 'Immediate Action' | 'Model Further' | 'Monitor' | 'Low Priority'

export type RecommendedAction =
  | 'Tariff Migration Review'
  | 'Solar + Storage Candidate'
  | 'Incentive Application Priority'
  | 'Demand Charge Mitigation'
  | 'Operational Review'
  | 'Monitor Only'

export type IncentiveStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Submitted'
  | 'Awarded'
  | 'Not Eligible'

export type TariffName =
  | 'Current Tariff'
  | 'Flat Commercial'
  | 'TOU EV Rate'
  | 'Demand Charge Heavy'
  | 'Solar Friendly'

export type SiteArchetype =
  | 'High-Cost Urban California'
  | 'High-Demand Corridor'
  | 'Solar-Friendly Southwest'
  | 'Incentive-Rich Northeast'
  | 'Low-Utilization Rural'
  | 'High-Utilization Metro'
  | 'Grid-Constrained'
  | 'Stable Base'

export interface BaseSite {
  siteId: string
  siteName: string
  city: string
  state: StateCode
  region: string
  latitude: number
  longitude: number
  utilityProvider: string
  tariffType: string
  numberOfStalls: number
  monthlyKwh: number
  peakDemandKw: number
  energyRatePerKwh: number
  demandChargePerKw: number
  fixedMonthlyFee: number
  monthlyEnergyBill: number
  effectiveCostPerKwh: number
  utilizationRate: number
  uptimePercent: number
  solarFeasibilityScore: number
  batteryFeasibilityScore: number
  gridConstraintScore: number
  incentiveEligibilityScore: number
  implementationComplexity: number
  currentIncentiveStatus: IncentiveStatus
  eligiblePrograms: string[]
  estimatedAnnualSavings: number
  recommendedAction: RecommendedAction
  priorityScore: number
  priorityCategory: PriorityCategory
  archetype: SiteArchetype
  offPeakUtilizationShare: number
  loadVolatility: number
}

export interface TariffAlternative {
  name: TariffName
  annualCost: number
  annualSavings: number
  percentSavings: number
  riskNote: string
  energyRatePerKwh: number
  demandChargePerKw: number
  fixedMonthlyFee: number
}

export interface TariffAnalysis {
  currentAnnualCost: number
  optimizedAnnualCost: number
  optimizedEffectiveCostPerKwh: number
  recommendedTariff: TariffName
  options: TariffAlternative[]
}

export interface SolarModelInputs {
  solarCostPerKw: number
  batteryCostPerKwh: number
  incentivePercentage: number
  demandChargeReductionPercent: number
  discountRate: number
}

export interface SolarStorageScenario {
  recommendedSolarKw: number
  recommendedBatteryKwh: number
  grossCapex: number
  estimatedIncentiveOffset: number
  netCapex: number
  monthlyBillSavings: number
  annualBillSavings: number
  demandChargeReduction: number
  paybackPeriodYears: number
  fiveYearNetSavings: number
  solarCoveragePercent: number
  operatingExpense: number
}

export interface IncentiveProgram {
  programName: string
  programType: string
  eligibleStates: StateCode[]
  estimatedValue: number
  deadline: string
  requiredDocuments: string[]
  probabilityOfAward: number
  status: IncentiveStatus
  strategicNotes: string
}

export interface SiteIncentiveOpportunity {
  siteId: string
  siteName: string
  state: StateCode
  city: string
  programName: string
  programType: string
  deadline: string
  requiredDocuments: string[]
  probabilityOfAward: number
  estimatedValue: number
  expectedValue: number
  status: IncentiveStatus
  strategicNotes: string
  deadlineUrgency: number
  implementationReadiness: number
  queueScore: number
}

export interface PriorityWeights {
  annualSavings: number
  incentiveValue: number
  solarStorageFit: number
  demandChargeReduction: number
  utilizationImportance: number
  implementationComplexity: number
}

export interface PriorityBreakdownMetric {
  label: string
  score: number
  weightedContribution: number
  direction: 'positive' | 'negative'
}

export interface PriorityBreakdown {
  normalizedMetrics: {
    annualSavings: number
    incentiveValue: number
    solarStorageFit: number
    demandChargeReduction: number
    utilizationImportance: number
    implementationComplexity: number
  }
  rawScore: number
  priorityScore: number
  drivers: PriorityBreakdownMetric[]
}

export interface Site extends BaseSite {
  tariffAnalysis: TariffAnalysis
  solarStorageModel: SolarStorageScenario
  incentiveOpportunities: SiteIncentiveOpportunity[]
  priorityBreakdown: PriorityBreakdown
  optimizedAnnualCost: number
}

export interface ExecutiveMemoData {
  title: string
  situation: string
  keyFindings: string[]
  recommendedPortfolio: string
  topSites: Array<{
    siteId: string
    siteName: string
    action: RecommendedAction
    annualSavings: number
  }>
  estimatedAnnualSavings: number
  solarStorageRecommendation: string
  incentiveRecommendation: string
  risks: string[]
  actionPlan30: string[]
  actionPlan60: string[]
  actionPlan90: string[]
  plainText: string
}
