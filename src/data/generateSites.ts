import { calculateEffectiveCostPerKwh, calculateMonthlyEnergyBill, clamp, round } from '../utils/costCalculations'
import type { BaseSite, IncentiveStatus, PriorityCategory, RecommendedAction, SiteArchetype, StateCode } from '../types/site'

interface CitySeed {
  city: string
  latitude: number
  longitude: number
}

interface StateSeed {
  state: StateCode
  region: string
  utilities: string[]
  cities: CitySeed[]
  energyRateBase: number
  demandChargeBase: number
  solarBias: number
  incentiveBias: number
}

interface ArchetypeSeed {
  tariffType: string
  stalls: [number, number]
  utilization: [number, number]
  uptime: [number, number]
  energyRateMultiplier: number
  demandChargeMultiplier: number
  solarShift: number
  batteryShift: number
  gridShift: number
  incentiveShift: number
  complexity: [number, number]
  offPeak: [number, number]
  volatility: [number, number]
}

const stateSeeds: StateSeed[] = [
  {
    state: 'CA',
    region: 'West Coast',
    utilities: ['Pacific Metro Utility', 'Sierra Clean Grid', 'Coastal Reliability Power'],
    energyRateBase: 0.248,
    demandChargeBase: 27,
    solarBias: 22,
    incentiveBias: 18,
    cities: [
      { city: 'Los Angeles', latitude: 34.05, longitude: -118.24 },
      { city: 'San Jose', latitude: 37.34, longitude: -121.89 },
      { city: 'San Diego', latitude: 32.72, longitude: -117.16 },
      { city: 'Fresno', latitude: 36.74, longitude: -119.77 },
      { city: 'Sacramento', latitude: 38.58, longitude: -121.49 },
      { city: 'Bakersfield', latitude: 35.37, longitude: -119.02 },
    ],
  },
  {
    state: 'TX',
    region: 'South Central',
    utilities: ['Lone Star Transmission', 'Gulf Corridor Electric', 'Metro Plains Energy'],
    energyRateBase: 0.136,
    demandChargeBase: 18,
    solarBias: 16,
    incentiveBias: 10,
    cities: [
      { city: 'Austin', latitude: 30.27, longitude: -97.74 },
      { city: 'Houston', latitude: 29.76, longitude: -95.36 },
      { city: 'Dallas', latitude: 32.77, longitude: -96.79 },
      { city: 'El Paso', latitude: 31.76, longitude: -106.49 },
      { city: 'San Antonio', latitude: 29.42, longitude: -98.49 },
      { city: 'Lubbock', latitude: 33.58, longitude: -101.85 },
    ],
  },
  {
    state: 'AZ',
    region: 'Southwest',
    utilities: ['Desert Valley Power', 'Sonoran Grid Services'],
    energyRateBase: 0.121,
    demandChargeBase: 16,
    solarBias: 26,
    incentiveBias: 11,
    cities: [
      { city: 'Phoenix', latitude: 33.45, longitude: -112.07 },
      { city: 'Tucson', latitude: 32.22, longitude: -110.97 },
      { city: 'Flagstaff', latitude: 35.2, longitude: -111.65 },
      { city: 'Mesa', latitude: 33.41, longitude: -111.83 },
      { city: 'Yuma', latitude: 32.69, longitude: -114.62 },
      { city: 'Scottsdale', latitude: 33.49, longitude: -111.93 },
    ],
  },
  {
    state: 'NV',
    region: 'Southwest',
    utilities: ['Silver Range Electric', 'Mojave Utility Network'],
    energyRateBase: 0.114,
    demandChargeBase: 14,
    solarBias: 24,
    incentiveBias: 10,
    cities: [
      { city: 'Las Vegas', latitude: 36.17, longitude: -115.14 },
      { city: 'Reno', latitude: 39.53, longitude: -119.81 },
      { city: 'Henderson', latitude: 36.04, longitude: -114.98 },
      { city: 'Carson City', latitude: 39.16, longitude: -119.76 },
      { city: 'Elko', latitude: 40.83, longitude: -115.76 },
      { city: 'Mesquite', latitude: 36.8, longitude: -114.07 },
    ],
  },
  {
    state: 'NY',
    region: 'Northeast',
    utilities: ['Empire Grid Company', 'Hudson Reliability Power'],
    energyRateBase: 0.198,
    demandChargeBase: 24,
    solarBias: 9,
    incentiveBias: 23,
    cities: [
      { city: 'New York', latitude: 40.71, longitude: -74.0 },
      { city: 'Buffalo', latitude: 42.89, longitude: -78.88 },
      { city: 'Albany', latitude: 42.65, longitude: -73.75 },
      { city: 'Syracuse', latitude: 43.05, longitude: -76.15 },
      { city: 'Rochester', latitude: 43.15, longitude: -77.61 },
      { city: 'White Plains', latitude: 41.03, longitude: -73.76 },
    ],
  },
  {
    state: 'FL',
    region: 'Southeast',
    utilities: ['Sun Coast Energy', 'Atlantic Clean Power'],
    energyRateBase: 0.149,
    demandChargeBase: 19,
    solarBias: 18,
    incentiveBias: 12,
    cities: [
      { city: 'Miami', latitude: 25.76, longitude: -80.19 },
      { city: 'Orlando', latitude: 28.54, longitude: -81.38 },
      { city: 'Tampa', latitude: 27.95, longitude: -82.46 },
      { city: 'Jacksonville', latitude: 30.33, longitude: -81.66 },
      { city: 'Fort Myers', latitude: 26.64, longitude: -81.87 },
      { city: 'Tallahassee', latitude: 30.44, longitude: -84.28 },
    ],
  },
  {
    state: 'IL',
    region: 'Midwest',
    utilities: ['Great Lakes Transmission', 'Prairie State Power'],
    energyRateBase: 0.171,
    demandChargeBase: 21,
    solarBias: 8,
    incentiveBias: 17,
    cities: [
      { city: 'Chicago', latitude: 41.88, longitude: -87.63 },
      { city: 'Springfield', latitude: 39.78, longitude: -89.64 },
      { city: 'Peoria', latitude: 40.69, longitude: -89.59 },
      { city: 'Naperville', latitude: 41.75, longitude: -88.15 },
      { city: 'Rockford', latitude: 42.27, longitude: -89.09 },
      { city: 'Champaign', latitude: 40.12, longitude: -88.24 },
    ],
  },
  {
    state: 'WA',
    region: 'Pacific Northwest',
    utilities: ['Cascadia Utility Group', 'Puget Grid Services'],
    energyRateBase: 0.128,
    demandChargeBase: 17,
    solarBias: 6,
    incentiveBias: 18,
    cities: [
      { city: 'Seattle', latitude: 47.61, longitude: -122.33 },
      { city: 'Tacoma', latitude: 47.25, longitude: -122.44 },
      { city: 'Spokane', latitude: 47.66, longitude: -117.43 },
      { city: 'Bellevue', latitude: 47.61, longitude: -122.2 },
      { city: 'Vancouver', latitude: 45.64, longitude: -122.66 },
      { city: 'Yakima', latitude: 46.6, longitude: -120.51 },
    ],
  },
  {
    state: 'CO',
    region: 'Mountain',
    utilities: ['Front Range Electric', 'High Desert Reliability'],
    energyRateBase: 0.144,
    demandChargeBase: 17,
    solarBias: 20,
    incentiveBias: 16,
    cities: [
      { city: 'Denver', latitude: 39.74, longitude: -104.99 },
      { city: 'Colorado Springs', latitude: 38.83, longitude: -104.82 },
      { city: 'Fort Collins', latitude: 40.58, longitude: -105.08 },
      { city: 'Pueblo', latitude: 38.25, longitude: -104.61 },
      { city: 'Grand Junction', latitude: 39.06, longitude: -108.55 },
      { city: 'Boulder', latitude: 40.01, longitude: -105.27 },
    ],
  },
  {
    state: 'MA',
    region: 'Northeast',
    utilities: ['Harbor Grid & Light', 'Bay State Electric'],
    energyRateBase: 0.224,
    demandChargeBase: 22,
    solarBias: 7,
    incentiveBias: 24,
    cities: [
      { city: 'Boston', latitude: 42.36, longitude: -71.06 },
      { city: 'Worcester', latitude: 42.26, longitude: -71.8 },
      { city: 'Springfield', latitude: 42.1, longitude: -72.59 },
      { city: 'Lowell', latitude: 42.63, longitude: -71.32 },
      { city: 'Cambridge', latitude: 42.37, longitude: -71.11 },
      { city: 'New Bedford', latitude: 41.64, longitude: -70.93 },
    ],
  },
  {
    state: 'GA',
    region: 'Southeast',
    utilities: ['Peachtree Transmission', 'Southern Charge Electric'],
    energyRateBase: 0.133,
    demandChargeBase: 15,
    solarBias: 17,
    incentiveBias: 15,
    cities: [
      { city: 'Atlanta', latitude: 33.75, longitude: -84.39 },
      { city: 'Savannah', latitude: 32.08, longitude: -81.09 },
      { city: 'Augusta', latitude: 33.47, longitude: -81.97 },
      { city: 'Macon', latitude: 32.84, longitude: -83.63 },
      { city: 'Athens', latitude: 33.95, longitude: -83.38 },
      { city: 'Valdosta', latitude: 30.83, longitude: -83.28 },
    ],
  },
  {
    state: 'OR',
    region: 'Pacific Northwest',
    utilities: ['Willamette Energy', 'Cascade Mobility Power'],
    energyRateBase: 0.151,
    demandChargeBase: 18,
    solarBias: 12,
    incentiveBias: 19,
    cities: [
      { city: 'Portland', latitude: 45.52, longitude: -122.68 },
      { city: 'Salem', latitude: 44.94, longitude: -123.03 },
      { city: 'Eugene', latitude: 44.05, longitude: -123.09 },
      { city: 'Bend', latitude: 44.06, longitude: -121.31 },
      { city: 'Medford', latitude: 42.33, longitude: -122.87 },
      { city: 'Corvallis', latitude: 44.56, longitude: -123.26 },
    ],
  },
]

const archetypeSeeds: Record<SiteArchetype, ArchetypeSeed> = {
  'High-Cost Urban California': {
    tariffType: 'Urban TOU Commercial',
    stalls: [20, 40],
    utilization: [0.72, 0.95],
    uptime: [97.8, 99.5],
    energyRateMultiplier: 1.16,
    demandChargeMultiplier: 1.24,
    solarShift: 8,
    batteryShift: 12,
    gridShift: 14,
    incentiveShift: 12,
    complexity: [52, 78],
    offPeak: [0.54, 0.76],
    volatility: [42, 67],
  },
  'High-Demand Corridor': {
    tariffType: 'Legacy Demand',
    stalls: [16, 32],
    utilization: [0.58, 0.84],
    uptime: [97.2, 99.2],
    energyRateMultiplier: 1.01,
    demandChargeMultiplier: 1.28,
    solarShift: 5,
    batteryShift: 16,
    gridShift: 10,
    incentiveShift: 6,
    complexity: [40, 72],
    offPeak: [0.58, 0.83],
    volatility: [34, 58],
  },
  'Solar-Friendly Southwest': {
    tariffType: 'Hybrid Solar Host',
    stalls: [14, 28],
    utilization: [0.52, 0.78],
    uptime: [97.0, 99.0],
    energyRateMultiplier: 0.96,
    demandChargeMultiplier: 0.98,
    solarShift: 24,
    batteryShift: 15,
    gridShift: 6,
    incentiveShift: 8,
    complexity: [28, 56],
    offPeak: [0.62, 0.86],
    volatility: [24, 46],
  },
  'Incentive-Rich Northeast': {
    tariffType: 'EV Fleet TOU',
    stalls: [12, 24],
    utilization: [0.48, 0.75],
    uptime: [97.6, 99.4],
    energyRateMultiplier: 1.11,
    demandChargeMultiplier: 1.12,
    solarShift: 2,
    batteryShift: 9,
    gridShift: 8,
    incentiveShift: 24,
    complexity: [38, 66],
    offPeak: [0.48, 0.69],
    volatility: [31, 54],
  },
  'Low-Utilization Rural': {
    tariffType: 'Flat Rural Commercial',
    stalls: [8, 16],
    utilization: [0.28, 0.49],
    uptime: [96.8, 98.8],
    energyRateMultiplier: 0.93,
    demandChargeMultiplier: 0.94,
    solarShift: 8,
    batteryShift: 3,
    gridShift: 4,
    incentiveShift: 6,
    complexity: [18, 42],
    offPeak: [0.67, 0.91],
    volatility: [22, 44],
  },
  'High-Utilization Metro': {
    tariffType: 'Load Flex Premium',
    stalls: [18, 36],
    utilization: [0.74, 0.96],
    uptime: [98.2, 99.6],
    energyRateMultiplier: 1.03,
    demandChargeMultiplier: 1.06,
    solarShift: 4,
    batteryShift: 10,
    gridShift: 12,
    incentiveShift: 8,
    complexity: [44, 74],
    offPeak: [0.43, 0.61],
    volatility: [38, 62],
  },
  'Grid-Constrained': {
    tariffType: 'Constraint Exposure',
    stalls: [14, 30],
    utilization: [0.56, 0.84],
    uptime: [96.5, 98.5],
    energyRateMultiplier: 1.04,
    demandChargeMultiplier: 1.18,
    solarShift: 6,
    batteryShift: 14,
    gridShift: 24,
    incentiveShift: 10,
    complexity: [54, 82],
    offPeak: [0.49, 0.72],
    volatility: [44, 69],
  },
  'Stable Base': {
    tariffType: 'Balanced Commercial',
    stalls: [12, 22],
    utilization: [0.45, 0.66],
    uptime: [97.4, 99.1],
    energyRateMultiplier: 0.99,
    demandChargeMultiplier: 1.0,
    solarShift: 4,
    batteryShift: 4,
    gridShift: 2,
    incentiveShift: 4,
    complexity: [22, 48],
    offPeak: [0.59, 0.79],
    volatility: [20, 40],
  },
}

const stateArchetypeRotation: Record<StateCode, SiteArchetype[]> = {
  AZ: ['Solar-Friendly Southwest', 'High-Demand Corridor', 'Stable Base', 'Low-Utilization Rural'],
  CA: ['High-Cost Urban California', 'Grid-Constrained', 'High-Utilization Metro', 'High-Demand Corridor', 'Stable Base'],
  CO: ['Solar-Friendly Southwest', 'High-Demand Corridor', 'Stable Base', 'Grid-Constrained'],
  FL: ['High-Utilization Metro', 'High-Demand Corridor', 'Stable Base', 'Low-Utilization Rural'],
  GA: ['High-Utilization Metro', 'Stable Base', 'High-Demand Corridor', 'Low-Utilization Rural'],
  IL: ['High-Demand Corridor', 'Incentive-Rich Northeast', 'Stable Base', 'Grid-Constrained'],
  MA: ['Incentive-Rich Northeast', 'High-Cost Urban California', 'Stable Base', 'Grid-Constrained'],
  NV: ['Solar-Friendly Southwest', 'High-Demand Corridor', 'Stable Base', 'Grid-Constrained'],
  NY: ['Incentive-Rich Northeast', 'High-Utilization Metro', 'Stable Base', 'Grid-Constrained'],
  OR: ['Incentive-Rich Northeast', 'Solar-Friendly Southwest', 'Stable Base', 'Low-Utilization Rural'],
  TX: ['High-Demand Corridor', 'High-Utilization Metro', 'Solar-Friendly Southwest', 'Stable Base'],
  WA: ['Incentive-Rich Northeast', 'Stable Base', 'Grid-Constrained', 'High-Utilization Metro'],
}

const mulberry32 = (seed: number) => {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const randomBetween = (random: () => number, min: number, max: number) => min + (max - min) * random()
const randomInt = (random: () => number, min: number, max: number) => Math.round(randomBetween(random, min, max))

const pickIncentiveStatus = (seedScore: number, index: number): IncentiveStatus => {
  if (seedScore < 42) {
    return 'Not Eligible'
  }

  if (index % 13 === 0) {
    return 'Awarded'
  }

  if (index % 7 === 0) {
    return 'Submitted'
  }

  if (index % 5 === 0) {
    return 'In Progress'
  }

  return 'Not Started'
}

const placeholderAction: RecommendedAction = 'Monitor Only'
const placeholderCategory: PriorityCategory = 'Monitor'

export const generateSites = (): BaseSite[] => {
  const portfolio: BaseSite[] = []

  stateSeeds.forEach((stateSeed, stateIndex) => {
    const rotation = stateArchetypeRotation[stateSeed.state]

    for (let localIndex = 0; localIndex < 18; localIndex += 1) {
      const random = mulberry32((stateIndex + 1) * 1000 + localIndex * 37 + 19)
      const citySeed = stateSeed.cities[localIndex % stateSeed.cities.length]
      const utilityProvider = stateSeed.utilities[localIndex % stateSeed.utilities.length]
      const archetype = rotation[localIndex % rotation.length]
      const archetypeSeed = archetypeSeeds[archetype]
      const siteId = `${stateSeed.state}-${String(localIndex + 1).padStart(3, '0')}`
      const numberOfStalls = randomInt(random, archetypeSeed.stalls[0], archetypeSeed.stalls[1])
      const utilizationRate = round(randomBetween(random, archetypeSeed.utilization[0], archetypeSeed.utilization[1]), 2)
      const monthlyKwh = round(
        numberOfStalls * (5200 + utilizationRate * 3900 + randomBetween(random, 250, 1650)),
        0,
      )
      const peakDemandKw = round(
        clamp(monthlyKwh / 248 + numberOfStalls * randomBetween(random, 7.5, 13.5), 140, 1425),
        0,
      )
      const energyRatePerKwh = round(
        stateSeed.energyRateBase * archetypeSeed.energyRateMultiplier + randomBetween(random, -0.012, 0.018),
        4,
      )
      const demandChargePerKw = round(
        stateSeed.demandChargeBase * archetypeSeed.demandChargeMultiplier + randomBetween(random, -1.2, 2.4),
        2,
      )
      const fixedMonthlyFee = round(680 + numberOfStalls * randomBetween(random, 18, 42), 0)
      const monthlyEnergyBill = calculateMonthlyEnergyBill(
        monthlyKwh,
        energyRatePerKwh,
        peakDemandKw,
        demandChargePerKw,
        fixedMonthlyFee,
      )
      const solarFeasibilityScore = round(
        clamp(42 + stateSeed.solarBias + archetypeSeed.solarShift + randomBetween(random, -12, 12), 18, 98),
        0,
      )
      const batteryFeasibilityScore = round(
        clamp(38 + archetypeSeed.batteryShift + stateSeed.solarBias / 2 + randomBetween(random, -11, 13), 20, 96),
        0,
      )
      const gridConstraintScore = round(
        clamp(34 + archetypeSeed.gridShift + randomBetween(random, -10, 16), 12, 96),
        0,
      )
      const incentiveEligibilityScore = round(
        clamp(36 + stateSeed.incentiveBias + archetypeSeed.incentiveShift + randomBetween(random, -12, 14), 14, 98),
        0,
      )
      const implementationComplexity = round(
        randomBetween(random, archetypeSeed.complexity[0], archetypeSeed.complexity[1]),
        0,
      )
      const offPeakUtilizationShare = round(
        clamp(randomBetween(random, archetypeSeed.offPeak[0], archetypeSeed.offPeak[1]), 0.32, 0.92),
        2,
      )
      const loadVolatility = round(randomBetween(random, archetypeSeed.volatility[0], archetypeSeed.volatility[1]), 0)
      const uptimePercent = round(randomBetween(random, archetypeSeed.uptime[0], archetypeSeed.uptime[1]), 1)
      const effectiveCostPerKwh = calculateEffectiveCostPerKwh(monthlyEnergyBill, monthlyKwh)
      const currentIncentiveStatus = pickIncentiveStatus(incentiveEligibilityScore, localIndex + stateIndex * 18)

      portfolio.push({
        siteId,
        siteName: `${citySeed.city} ${localIndex % 2 === 0 ? 'Energy Hub' : 'Corridor Plaza'}`,
        city: citySeed.city,
        state: stateSeed.state,
        region: stateSeed.region,
        latitude: round(citySeed.latitude + randomBetween(random, -0.22, 0.22), 3),
        longitude: round(citySeed.longitude + randomBetween(random, -0.26, 0.26), 3),
        utilityProvider,
        tariffType: archetypeSeed.tariffType,
        numberOfStalls,
        monthlyKwh,
        peakDemandKw,
        energyRatePerKwh,
        demandChargePerKw,
        fixedMonthlyFee,
        monthlyEnergyBill,
        effectiveCostPerKwh,
        utilizationRate,
        uptimePercent,
        solarFeasibilityScore,
        batteryFeasibilityScore,
        gridConstraintScore,
        incentiveEligibilityScore,
        implementationComplexity,
        currentIncentiveStatus,
        eligiblePrograms: [],
        estimatedAnnualSavings: 0,
        recommendedAction: placeholderAction,
        priorityScore: 0,
        priorityCategory: placeholderCategory,
        archetype,
        offPeakUtilizationShare,
        loadVolatility,
      })
    }
  })

  return portfolio
}
