import type { BaseSite, SolarModelInputs, SolarStorageScenario, TariffAlternative, TariffAnalysis } from '../types/site'

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const round = (value: number, digits = 2) => {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

export const calculateMonthlyEnergyBill = (
  monthlyKwh: number,
  energyRatePerKwh: number,
  peakDemandKw: number,
  demandChargePerKw: number,
  fixedMonthlyFee: number,
) => round(monthlyKwh * energyRatePerKwh + peakDemandKw * demandChargePerKw + fixedMonthlyFee, 0)

export const calculateEffectiveCostPerKwh = (monthlyEnergyBill: number, monthlyKwh: number) =>
  round(monthlyEnergyBill / Math.max(monthlyKwh, 1), 4)

const getTariffRiskNote = (name: TariffAlternative['name'], site: BaseSite) => {
  switch (name) {
    case 'Flat Commercial':
      return site.loadVolatility > 58
        ? 'Predictability is low, so flat pricing could underperform during seasonal swings.'
        : 'Stable throughput profile makes flat pricing relatively durable.'
    case 'TOU EV Rate':
      return site.offPeakUtilizationShare < 0.58
        ? 'Savings depend on shifting more sessions into off-peak windows.'
        : 'High off-peak share supports strong time-of-use capture.'
    case 'Demand Charge Heavy':
      return site.peakDemandKw > 780
        ? 'Exposure rises materially if coincident peaks remain unmanaged.'
        : 'Lower energy charges are attractive, but peak discipline is required.'
    case 'Solar Friendly':
      return site.solarFeasibilityScore < 62
        ? 'Value is limited unless onsite generation can be paired with the tariff.'
        : 'High solar readiness improves effective savings and resilience.'
    default:
      return 'Existing tariff remains the reference case.'
  }
}

export const evaluateTariffOptions = (site: BaseSite): TariffAnalysis => {
  const currentAnnualCost = site.monthlyEnergyBill * 12
  const peakIntensity = clamp(site.peakDemandKw / Math.max(site.monthlyKwh / 300, 1), 0.45, 1.55)
  const offPeakBenefit = site.offPeakUtilizationShare
  const volatilityPenalty = site.loadVolatility / 100
  const solarBonus = site.solarFeasibilityScore / 100
  const batteryBonus = site.batteryFeasibilityScore / 100

  const alternatives: Omit<TariffAlternative, 'annualSavings' | 'percentSavings'>[] = [
    {
      name: 'Current Tariff',
      annualCost: currentAnnualCost,
      riskNote: 'Current blend of volumetric and demand costs anchors the baseline.',
      energyRatePerKwh: site.energyRatePerKwh,
      demandChargePerKw: site.demandChargePerKw,
      fixedMonthlyFee: site.fixedMonthlyFee,
    },
    {
      name: 'Flat Commercial',
      annualCost:
        calculateMonthlyEnergyBill(
          site.monthlyKwh,
          site.energyRatePerKwh * (0.95 + volatilityPenalty * 0.03),
          site.peakDemandKw,
          site.demandChargePerKw * (0.62 + peakIntensity * 0.08),
          site.fixedMonthlyFee + 130,
        ) * 12,
      riskNote: getTariffRiskNote('Flat Commercial', site),
      energyRatePerKwh: round(site.energyRatePerKwh * (0.95 + volatilityPenalty * 0.03), 4),
      demandChargePerKw: round(site.demandChargePerKw * (0.62 + peakIntensity * 0.08), 2),
      fixedMonthlyFee: round(site.fixedMonthlyFee + 130, 0),
    },
    {
      name: 'TOU EV Rate',
      annualCost:
        calculateMonthlyEnergyBill(
          site.monthlyKwh,
          site.energyRatePerKwh * (1.02 - offPeakBenefit * 0.16),
          site.peakDemandKw,
          site.demandChargePerKw * 0.74,
          site.fixedMonthlyFee + 210,
        ) * 12,
      riskNote: getTariffRiskNote('TOU EV Rate', site),
      energyRatePerKwh: round(site.energyRatePerKwh * (1.02 - offPeakBenefit * 0.16), 4),
      demandChargePerKw: round(site.demandChargePerKw * 0.74, 2),
      fixedMonthlyFee: round(site.fixedMonthlyFee + 210, 0),
    },
    {
      name: 'Demand Charge Heavy',
      annualCost:
        calculateMonthlyEnergyBill(
          site.monthlyKwh,
          site.energyRatePerKwh * 0.91,
          site.peakDemandKw,
          site.demandChargePerKw * (1.22 + peakIntensity * 0.16),
          site.fixedMonthlyFee + 90,
        ) * 12,
      riskNote: getTariffRiskNote('Demand Charge Heavy', site),
      energyRatePerKwh: round(site.energyRatePerKwh * 0.91, 4),
      demandChargePerKw: round(site.demandChargePerKw * (1.22 + peakIntensity * 0.16), 2),
      fixedMonthlyFee: round(site.fixedMonthlyFee + 90, 0),
    },
    {
      name: 'Solar Friendly',
      annualCost:
        calculateMonthlyEnergyBill(
          site.monthlyKwh,
          site.energyRatePerKwh * (0.99 - solarBonus * 0.1),
          site.peakDemandKw,
          site.demandChargePerKw * (0.8 - batteryBonus * 0.1),
          site.fixedMonthlyFee + 245,
        ) * 12,
      riskNote: getTariffRiskNote('Solar Friendly', site),
      energyRatePerKwh: round(site.energyRatePerKwh * (0.99 - solarBonus * 0.1), 4),
      demandChargePerKw: round(site.demandChargePerKw * (0.8 - batteryBonus * 0.1), 2),
      fixedMonthlyFee: round(site.fixedMonthlyFee + 245, 0),
    },
  ]

  const options = alternatives.map((option) => {
    const annualSavings = round(currentAnnualCost - option.annualCost, 0)
    return {
      ...option,
      annualSavings,
      percentSavings: round((annualSavings / Math.max(currentAnnualCost, 1)) * 100, 1),
    }
  })

  const optimized = options.reduce((best, option) => (option.annualCost < best.annualCost ? option : best), options[0])

  return {
    currentAnnualCost,
    optimizedAnnualCost: optimized.annualCost,
    optimizedEffectiveCostPerKwh: round(optimized.annualCost / Math.max(site.monthlyKwh * 12, 1), 4),
    recommendedTariff: optimized.name,
    options,
  }
}

export const calculateSolarStorageScenario = (site: BaseSite, inputs: SolarModelInputs): SolarStorageScenario => {
  const solarScore = site.solarFeasibilityScore / 100
  const batteryScore = site.batteryFeasibilityScore / 100
  const gridScore = site.gridConstraintScore / 100

  const recommendedSolarKw = round(
    clamp(site.numberOfStalls * (17 + solarScore * 10) + site.monthlyKwh / 2100, 180, 1850),
    0,
  )
  const recommendedBatteryKwh = round(
    clamp(site.peakDemandKw * (1.1 + batteryScore * 0.85) + site.numberOfStalls * 12, 260, 3200),
    0,
  )

  const grossCapex = round(recommendedSolarKw * inputs.solarCostPerKw + recommendedBatteryKwh * inputs.batteryCostPerKwh, 0)
  const incentiveCapture = clamp(inputs.incentivePercentage / 100 * (0.72 + site.incentiveEligibilityScore / 220), 0.08, 0.68)
  const estimatedIncentiveOffset = round(grossCapex * incentiveCapture, 0)
  const netCapex = round(grossCapex - estimatedIncentiveOffset, 0)

  const solarCoveragePercent = round(clamp(9 + solarScore * 22 + site.numberOfStalls / 3.1, 10, 42), 1)
  const solarSavingsMonthly = site.monthlyKwh * site.energyRatePerKwh * (solarCoveragePercent / 100) * 0.86
  const demandChargeReduction = round(
    site.peakDemandKw *
      site.demandChargePerKw *
      (inputs.demandChargeReductionPercent / 100) *
      (0.58 + batteryScore * 0.34 + gridScore * 0.12),
    0,
  )
  const operationalReviewLift = round(site.monthlyEnergyBill * (site.gridConstraintScore / 100) * 0.015, 0)
  const operatingExpense = round(grossCapex * 0.012, 0)
  const monthlyBillSavings = round(Math.max(solarSavingsMonthly + demandChargeReduction + operationalReviewLift - operatingExpense / 12, 0), 0)
  const annualBillSavings = round(monthlyBillSavings * 12, 0)
  const paybackPeriodYears = round(clamp(netCapex / Math.max(annualBillSavings, 1), 1.4, 24), 1)

  const annualDiscountRate = inputs.discountRate / 100
  const discountedFiveYearSavings = Array.from({ length: 5 }, (_, index) => annualBillSavings / (1 + annualDiscountRate) ** (index + 1))
    .reduce((sum, value) => sum + value, 0)
  const fiveYearNetSavings = round(discountedFiveYearSavings - netCapex, 0)

  return {
    recommendedSolarKw,
    recommendedBatteryKwh,
    grossCapex,
    estimatedIncentiveOffset,
    netCapex,
    monthlyBillSavings,
    annualBillSavings,
    demandChargeReduction,
    paybackPeriodYears,
    fiveYearNetSavings,
    solarCoveragePercent,
    operatingExpense,
  }
}
