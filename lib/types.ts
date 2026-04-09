// Shared TypeScript types for the Swiss Post case simulator.

export type PresetKey =
  | "statusQuo"
  | "conservative"
  | "moderate"
  | "aggressive"
  | "custom";

export interface SimulationParameters {
  // Volume
  lettersPerDay: number; // millions
  workingDaysPerYear: number;
  letterDeclineRate: number; // fraction, e.g. 0.05
  parcelsPerDay: number; // thousands
  parcelGrowthRate: number; // fraction, e.g. 0.04

  // Letter sorting infrastructure
  mainLetterCenters: number; // starting count (3)
  sortsPerLetter: number; // 2
  currentUtilization: number; // fraction, e.g. 0.75
  manualSortShare: number; // fraction of manual sorting, e.g. 0.05
  manualSortingCost: number; // CHF millions per year

  // Labor — letter sorting
  nightShiftWage: number; // CHF per hour
  dayShiftWage: number; // CHF per hour
  hoursPerShift: number; // 8
  nightShiftWorkers: number; // across all main centers
  dayShiftWorkers: number; // across all main centers

  // Building / infrastructure
  buildingCostPerCenter: number; // CHF millions per year
  buildingStaffPerCenter: number; // head count
  buildingStaffCost: number; // CHF per person per year

  // Parcel infrastructure
  parcelRenovationCost: number; // CHF millions per center
  parcelRenovationYears: number; // 3
  parcelRenovationStartYear: number; // when to start renovation if lever active

  // Revenue / EBIT
  letterPricePerUnit: number; // CHF
  parcelPricePerUnit: number; // CHF
  letterEbitMargin: number; // fraction
  parcelEbitMargin: number; // fraction

  // Price lever
  letterPriceIncrease: number; // fraction per year, e.g. 0.02
  priceElasticity: number; // 0.3 => each 1% price increase adds 0.3% decline

  // Transport
  transportCostBase: number; // CHF millions per year (base scenario 3 centers)
  transportCostIncreaseOnClosure: number; // fraction, e.g. 0.10

  // Strategic lever toggles
  eliminateNightShifts: boolean;
  eliminateNightShiftsYear: number; // 0..5
  closeOneCenter: boolean;
  stopOverdelivering: boolean;
  investInParcelInfra: boolean;
  expandNewBusiness: boolean;

  // New business parameters
  newBusinessTargetRevenue: number; // CHF millions at year 10
  newBusinessEbitMargin: number; // fraction

  // Closure dynamics
  closureUtilizationTarget: number; // e.g. 0.90 — feasibility threshold on remaining 2 centers
  closureLeadTimeYears: number; // 3
}

export type ScenarioKey =
  | "statusQuo"
  | "nightOnly"
  | "closureOnly"
  | "combined";

export interface YearResult {
  year: number;
  letterVolumeMillions: number; // millions of letters per day
  parcelVolumeThousands: number; // thousands of parcels per day
  annualLetters: number; // total annual letters in millions
  annualParcels: number; // total annual parcels in millions

  // Costs
  nightShiftCost: number; // CHF M
  dayShiftCost: number; // CHF M
  manualSortingCost: number; // CHF M
  buildingCost: number; // CHF M
  buildingStaffCost: number; // CHF M
  transportCost: number; // CHF M
  totalSortingCost: number; // CHF M (sum of above)

  // Revenue
  letterRevenue: number; // CHF M
  parcelRevenue: number; // CHF M
  newBusinessRevenue: number; // CHF M

  // EBIT
  letterEbit: number; // CHF M
  parcelEbit: number; // CHF M
  newBusinessEbit: number; // CHF M
  investmentCost: number; // CHF M (capex for parcel renovation)
  totalEbit: number; // CHF M

  // Workforce
  nightShiftHeadcount: number;
  dayShiftHeadcount: number;
  buildingStaffHeadcount: number;
  deliveryStaff: number;

  // Feasibility / state flags
  closureFeasible: boolean;
  closureOperational: boolean;
  centersOpen: number;
  parcelCapacityCrunch: boolean;

  // Letter price for this year
  letterPrice: number;
}

export interface ScenarioRun {
  scenario: ScenarioKey;
  years: YearResult[];
  cumulativeSortingCost: number[]; // one entry per year, cumulative
  cumulativeEbit: number[];
  closureOperationalYear: number | null; // when line becomes "solid"
  closureFeasibleYear: number | null;
  letterEbitTurnsNegativeYear: number | null;
  parcelCapacityCrunchYear: number | null;
}

export interface SimulationResults {
  scenarios: Record<ScenarioKey, ScenarioRun>;
  horizonYears: number; // 10
}
