import type { SimulationParameters, PresetKey } from "./types";

// Default parameter values that describe Swiss Post's letter sorting operation
// today. Numbers are in the units the UI displays (millions of letters per day,
// CHF millions per year for costs, etc.) so sliders stay readable.
export const DEFAULT_PARAMETERS: SimulationParameters = {
  // Volume
  lettersPerDay: 4, // million letters / day
  workingDaysPerYear: 300,
  letterDeclineRate: 0.05,
  parcelsPerDay: 700, // thousand parcels / day
  parcelGrowthRate: 0.04,

  // Letter sorting infrastructure
  mainLetterCenters: 3,
  sortsPerLetter: 2,
  currentUtilization: 0.75,
  manualSortShare: 0.05,
  manualSortingCost: 25, // CHF M / year

  // Labor — letter sorting
  nightShiftWage: 55,
  dayShiftWage: 35,
  hoursPerShift: 8,
  nightShiftWorkers: 800,
  dayShiftWorkers: 600,

  // Building / infrastructure
  buildingCostPerCenter: 20, // CHF M / year
  buildingStaffPerCenter: 70,
  buildingStaffCost: 105_000, // CHF / person / year

  // Parcel infrastructure
  parcelRenovationCost: 200, // CHF M / center
  parcelRenovationYears: 3,
  parcelRenovationStartYear: 2,

  // Revenue / EBIT
  letterPricePerUnit: 1.0,
  parcelPricePerUnit: 5.0,
  letterEbitMargin: 0.15,
  parcelEbitMargin: 0.08,

  // Price lever
  letterPriceIncrease: 0,
  priceElasticity: 0.3,

  // Transport
  transportCostBase: 180, // CHF M / year, baseline
  transportCostIncreaseOnClosure: 0.1,

  // Strategic lever toggles
  eliminateNightShifts: false,
  eliminateNightShiftsYear: 0,
  closeOneCenter: false,
  stopOverdelivering: false,
  investInParcelInfra: false,
  expandNewBusiness: false,

  // New business parameters
  newBusinessTargetRevenue: 100, // CHF M at year 10
  newBusinessEbitMargin: 0.1,

  // Closure dynamics
  closureUtilizationTarget: 0.9,
  closureLeadTimeYears: 3,
};

export const HORIZON_YEARS = 10;

// Scenario presets as documented in the case brief.
export const PRESETS: Record<
  Exclude<PresetKey, "custom">,
  Partial<SimulationParameters>
> = {
  statusQuo: {
    eliminateNightShifts: false,
    closeOneCenter: false,
    stopOverdelivering: false,
    investInParcelInfra: false,
    expandNewBusiness: false,
    letterPriceIncrease: 0,
    eliminateNightShiftsYear: 0,
  },
  conservative: {
    eliminateNightShifts: false,
    closeOneCenter: false,
    stopOverdelivering: true,
    investInParcelInfra: false,
    expandNewBusiness: false,
    letterPriceIncrease: 0,
    eliminateNightShiftsYear: 0,
  },
  moderate: {
    eliminateNightShifts: true,
    eliminateNightShiftsYear: 3,
    closeOneCenter: false,
    stopOverdelivering: true,
    investInParcelInfra: false,
    expandNewBusiness: true,
    letterPriceIncrease: 0.02,
  },
  aggressive: {
    eliminateNightShifts: true,
    eliminateNightShiftsYear: 1,
    closeOneCenter: true,
    stopOverdelivering: true,
    investInParcelInfra: true,
    expandNewBusiness: true,
    letterPriceIncrease: 0.05,
  },
};
