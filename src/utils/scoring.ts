import { calculateSolarStorageScenario, clamp, evaluateTariffOptions, round } from './costCalculations'
import type {
  BaseSite,
  IncentiveProgram,
  IncentiveStatus,
  PriorityCategory,
  PriorityBreakdown,
  PriorityWeights,
  RecommendedAction,
  Site,
  SiteIncentiveOpportunity,
  SolarModelInputs,
} from '../types/site'

export const defaultSolarInputs: SolarModelInputs = {
  solarCostPerKw: 1780,
  batteryCostPerKwh: 520,
  incentivePercentage: 28,
  demandChargeReductionPercent: 23,
  discountRate: 8,
}

export const defaultPriorityWeights: PriorityWeights = {
  annualSavings: 35,
  incentiveValue: 20,
  solarStorageFit: 15,
  demandChargeReduction: 15,
  utilizationImportance: 10,
  implementationComplexity: 5,
}

const normalizeValues = (values: number[]) => {
  const minimum = Math.min(...values)
  const maximum = Math.max(...values)

  return values.map((value) => {
    if (maximum === minimum) {
      return 50
    }

    return ((value - minimum) / (maximum - minimum)) * 100
  })
}

const daysUntil = (deadline: string) => {
  const currentDate = new Date('2026-05-27T00:00:00')
  const targetDate = new Date(`${deadline}T00:00:00`)
  const milliseconds = targetDate.getTime() - currentDate.getTime()
  return Math.max(1, Math.round(milliseconds / (1000 * 60 * 60 * 24)))
}

const pickOpportunityStatus = (baseStatus: IncentiveStatus, complexity: number, deadline: string, index: number): IncentiveStatus => {
  if (baseStatus === 'Not Eligible') {
    return 'Not Eligible'
  }

  if (daysUntil(deadline) < 30 && complexity < 44) {
    return 'In Progress'
  }

  if (index % 17 === 0) {
    return 'Awarded'
  }

  if (index % 11 === 0) {
    return 'Submitted'
  }

  return baseStatus
}

const shouldIncludeProgram = (site: BaseSite, program: IncentiveProgram) => {
  if (!program.eligibleStates.includes(site.state)) {
    return false
  }

  switch (program.programName) {
    case 'NEVI Corridor Acceleration':
      return site.numberOfStalls >= 12 && site.utilizationRate >= 0.54
    case 'IRA 30C Tax Credit':
      return site.solarFeasibilityScore >= 50 || site.batteryFeasibilityScore >= 52
    case 'State Clean Transportation Grant':
      return site.utilizationRate >= 0.46 && site.incentiveEligibilityScore >= 62
    case 'Utility Make-Ready Rebate':
      return site.gridConstraintScore >= 48 || site.implementationComplexity >= 36
    case 'Low-Carbon Fuel Credit':
      return site.utilizationRate >= 0.52 && site.monthlyKwh >= 135000
    case 'Local Infrastructure Grant':
      return site.archetype === 'High-Cost Urban California' || site.archetype === 'High-Utilization Metro'
    case 'Demand Response Program':
      return site.peakDemandKw >= 450 && site.batteryFeasibilityScore >= 58
    default:
      return false
  }
}

export const buildIncentiveQueue = (site: BaseSite, programs: IncentiveProgram[]): SiteIncentiveOpportunity[] => {
  const readiness = clamp(100 - site.implementationComplexity + site.uptimePercent * 0.2, 18, 96)

  return programs
    .filter((program) => shouldIncludeProgram(site, program))
    .map((program, index) => {
      const urgency = round(clamp(100 - daysUntil(program.deadline) * 0.85, 8, 100), 0)
      const expectedValue = round(
        program.estimatedValue *
          program.probabilityOfAward *
          (0.72 + site.incentiveEligibilityScore / 200 + site.utilizationRate / 4),
        0,
      )
      const status = pickOpportunityStatus(site.currentIncentiveStatus, site.implementationComplexity, program.deadline, index)
      const queueScore = round(expectedValue / 6000 + urgency * 0.8 + readiness * 0.55, 1)

      return {
        siteId: site.siteId,
        siteName: site.siteName,
        state: site.state,
        city: site.city,
        programName: program.programName,
        programType: program.programType,
        deadline: program.deadline,
        requiredDocuments: program.requiredDocuments,
        probabilityOfAward: program.probabilityOfAward,
        estimatedValue: program.estimatedValue,
        expectedValue,
        status,
        strategicNotes: program.strategicNotes,
        deadlineUrgency: urgency,
        implementationReadiness: round(readiness, 0),
        queueScore,
      }
    })
    .sort((left, right) => right.queueScore - left.queueScore)
}

const getRecommendedAction = (
  site: BaseSite,
  tariffAnnualSavings: number,
  solarAnnualSavings: number,
  topIncentiveExpectedValue: number,
): RecommendedAction => {
  if (solarAnnualSavings >= tariffAnnualSavings * 1.08 && site.solarFeasibilityScore >= 68 && site.batteryFeasibilityScore >= 62) {
    return 'Solar + Storage Candidate'
  }

  if (site.peakDemandKw * site.demandChargePerKw * 12 > 165000 && site.batteryFeasibilityScore >= 56) {
    return 'Demand Charge Mitigation'
  }

  if (tariffAnnualSavings >= solarAnnualSavings * 0.82 && tariffAnnualSavings > 22000) {
    return 'Tariff Migration Review'
  }

  if (topIncentiveExpectedValue > 120000 && site.incentiveEligibilityScore >= 68) {
    return 'Incentive Application Priority'
  }

  if (site.uptimePercent < 98.1 || site.gridConstraintScore > 72) {
    return 'Operational Review'
  }

  return 'Monitor Only'
}

export const getPriorityCategory = (priorityScore: number): PriorityCategory => {
  if (priorityScore >= 80) {
    return 'Immediate Action'
  }

  if (priorityScore >= 60) {
    return 'Model Further'
  }

  if (priorityScore >= 40) {
    return 'Monitor'
  }

  return 'Low Priority'
}

export const buildPortfolio = (
  baseSites: BaseSite[],
  programs: IncentiveProgram[],
  solarInputs: SolarModelInputs,
  weights: PriorityWeights,
): Site[] => {
  const intermediate = baseSites.map((site) => {
    const tariffAnalysis = evaluateTariffOptions(site)
    const solarStorageModel = calculateSolarStorageScenario(site, solarInputs)
    const incentiveOpportunities = buildIncentiveQueue(site, programs)
    const bestTariffSavings = Math.max(...tariffAnalysis.options.map((option) => option.annualSavings))
    const demandChargeOpportunity = site.peakDemandKw * site.demandChargePerKw * 12 * 0.18
    const estimatedAnnualSavings = round(
      Math.max(bestTariffSavings, solarStorageModel.annualBillSavings, demandChargeOpportunity * 0.72),
      0,
    )
    const topIncentiveExpectedValue = incentiveOpportunities[0]?.expectedValue ?? 0
    const recommendedAction = getRecommendedAction(
      site,
      bestTariffSavings,
      solarStorageModel.annualBillSavings,
      topIncentiveExpectedValue,
    )

    return {
      site,
      tariffAnalysis,
      solarStorageModel,
      incentiveOpportunities,
      estimatedAnnualSavings,
      topIncentiveExpectedValue,
      demandChargeOpportunity,
      utilizationImportance:
        site.utilizationRate * 70 + site.numberOfStalls * 0.6 + site.uptimePercent * 0.15 + site.gridConstraintScore * 0.08,
      solarStorageFit: (site.solarFeasibilityScore + site.batteryFeasibilityScore) / 2,
      recommendedAction,
    }
  })

  const normalizedAnnualSavings = normalizeValues(intermediate.map((entry) => entry.estimatedAnnualSavings))
  const normalizedIncentiveValues = normalizeValues(intermediate.map((entry) => entry.topIncentiveExpectedValue))
  const normalizedDemandCharge = normalizeValues(intermediate.map((entry) => entry.demandChargeOpportunity))
  const normalizedUtilization = normalizeValues(intermediate.map((entry) => entry.utilizationImportance))

  return intermediate
    .map((entry, index) => {
      const metrics = {
        annualSavings: round(normalizedAnnualSavings[index], 1),
        incentiveValue: round(normalizedIncentiveValues[index], 1),
        solarStorageFit: round(entry.solarStorageFit, 1),
        demandChargeReduction: round(normalizedDemandCharge[index], 1),
        utilizationImportance: round(normalizedUtilization[index], 1),
        implementationComplexity: round(entry.site.implementationComplexity, 1),
      }

      const rawScore =
        metrics.annualSavings * weights.annualSavings +
        metrics.incentiveValue * weights.incentiveValue +
        metrics.solarStorageFit * weights.solarStorageFit +
        metrics.demandChargeReduction * weights.demandChargeReduction +
        metrics.utilizationImportance * weights.utilizationImportance -
        metrics.implementationComplexity * weights.implementationComplexity
      const totalWeight = Object.values(weights).reduce((sum, value) => sum + value, 0)
      const priorityScore = round(clamp((rawScore + weights.implementationComplexity * 100) / Math.max(totalWeight, 1), 0, 100), 1)

      const priorityBreakdown: PriorityBreakdown = {
        normalizedMetrics: metrics,
        rawScore: round(rawScore, 1),
        priorityScore,
        drivers: [
          {
            label: 'Annual Savings Potential',
            score: metrics.annualSavings,
            weightedContribution: round((metrics.annualSavings * weights.annualSavings) / Math.max(totalWeight, 1), 1),
            direction: 'positive',
          },
          {
            label: 'Incentive Value',
            score: metrics.incentiveValue,
            weightedContribution: round((metrics.incentiveValue * weights.incentiveValue) / Math.max(totalWeight, 1), 1),
            direction: 'positive',
          },
          {
            label: 'Solar/Storage Fit',
            score: metrics.solarStorageFit,
            weightedContribution: round((metrics.solarStorageFit * weights.solarStorageFit) / Math.max(totalWeight, 1), 1),
            direction: 'positive',
          },
          {
            label: 'Demand Charge Reduction',
            score: metrics.demandChargeReduction,
            weightedContribution: round((metrics.demandChargeReduction * weights.demandChargeReduction) / Math.max(totalWeight, 1), 1),
            direction: 'positive',
          },
          {
            label: 'Utilization / Strategic Importance',
            score: metrics.utilizationImportance,
            weightedContribution: round((metrics.utilizationImportance * weights.utilizationImportance) / Math.max(totalWeight, 1), 1),
            direction: 'positive',
          },
          {
            label: 'Implementation Complexity',
            score: metrics.implementationComplexity,
            weightedContribution: round((-metrics.implementationComplexity * weights.implementationComplexity) / Math.max(totalWeight, 1), 1),
            direction: 'negative',
          },
        ],
      }

      return {
        ...entry.site,
        eligiblePrograms: entry.incentiveOpportunities.map((opportunity) => opportunity.programName),
        estimatedAnnualSavings: entry.estimatedAnnualSavings,
        recommendedAction: entry.recommendedAction,
        priorityScore,
        priorityCategory: getPriorityCategory(priorityScore),
        currentIncentiveStatus: entry.incentiveOpportunities[0]?.status ?? entry.site.currentIncentiveStatus,
        tariffAnalysis: entry.tariffAnalysis,
        solarStorageModel: entry.solarStorageModel,
        incentiveOpportunities: entry.incentiveOpportunities,
        priorityBreakdown,
        optimizedAnnualCost: entry.tariffAnalysis.optimizedAnnualCost,
      }
    })
    .sort((left, right) => right.priorityScore - left.priorityScore)
}
