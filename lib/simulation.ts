import type {
  ScenarioKey,
  ScenarioRun,
  SimulationParameters,
  SimulationResults,
  YearResult,
} from "./types";
import { HORIZON_YEARS } from "./defaults";

// Delivery staff (last-mile) headcount is derived from the case context and
// is held constant across scenarios since none of the sorting levers touch it.
const DELIVERY_STAFF = 13_200;

// For scenarios other than "combined" we force the lever set so the chart
// shows the isolated impact of that lever while the volume / cost structure
// parameters stay under the user's control.
function applyScenarioOverrides(
  base: SimulationParameters,
  scenario: ScenarioKey,
): SimulationParameters {
  const clone: SimulationParameters = { ...base };
  switch (scenario) {
    case "statusQuo":
      clone.eliminateNightShifts = false;
      clone.closeOneCenter = false;
      clone.stopOverdelivering = false;
      clone.investInParcelInfra = false;
      clone.expandNewBusiness = false;
      clone.letterPriceIncrease = 0;
      return clone;
    case "nightOnly":
      clone.eliminateNightShifts = true;
      clone.closeOneCenter = false;
      clone.stopOverdelivering = false;
      clone.investInParcelInfra = false;
      clone.expandNewBusiness = false;
      clone.letterPriceIncrease = 0;
      return clone;
    case "closureOnly":
      clone.eliminateNightShifts = false;
      clone.closeOneCenter = true;
      clone.stopOverdelivering = false;
      clone.investInParcelInfra = false;
      clone.expandNewBusiness = false;
      clone.letterPriceIncrease = 0;
      return clone;
    case "combined":
      return clone;
  }
}

// Runs a single scenario across the full horizon (year 0 through year 10).
function runScenario(
  baseParams: SimulationParameters,
  scenario: ScenarioKey,
): ScenarioRun {
  const params = applyScenarioOverrides(baseParams, scenario);
  const years: YearResult[] = [];
  const cumulativeSortingCost: number[] = [];
  const cumulativeEbit: number[] = [];

  let runningCost = 0;
  let runningEbit = 0;
  let closureFeasibleYear: number | null = null;
  let closureOperationalYear: number | null = null;
  let letterEbitNegativeYear: number | null = null;
  let parcelCapacityCrunchYear: number | null = null;

  // Network capacity is keyed off year-0 throughput; one "sorting event" is
  // a single pass of one letter through one center. Two passes per letter.
  const year0SortingEvents =
    params.lettersPerDay * params.workingDaysPerYear * params.sortsPerLetter;
  const totalSystemCapacity = year0SortingEvents / params.currentUtilization;
  const capacityPerCenter = totalSystemCapacity / params.mainLetterCenters;
  const twoCenterAllowedEvents =
    capacityPerCenter * 2 * params.closureUtilizationTarget;

  // Price elasticity creates a feedback: each 1% of price increase
  // adds `priceElasticity` percent to the decline rate.
  const effectiveDeclineRate =
    params.letterDeclineRate +
    params.letterPriceIncrease * params.priceElasticity;

  for (let y = 0; y <= HORIZON_YEARS; y++) {
    const volumeFactor = Math.pow(1 - effectiveDeclineRate, y);
    const lettersPerDayY = params.lettersPerDay * volumeFactor;
    const annualLetters = lettersPerDayY * params.workingDaysPerYear; // millions
    const sortingEventsY = annualLetters * params.sortsPerLetter;

    const parcelsPerDayY =
      params.parcelsPerDay * Math.pow(1 + params.parcelGrowthRate, y);
    const annualParcels =
      (parcelsPerDayY * params.workingDaysPerYear) / 1000; // millions

    // Feasibility: remaining 2 centers can absorb the volume at the target
    // utilization, expressed in sorting events per year.
    const feasibleThisYear = sortingEventsY <= twoCenterAllowedEvents;
    if (feasibleThisYear && closureFeasibleYear === null) {
      closureFeasibleYear = y;
    }

    // Actual closure is feasible year + lead time, and only when the user
    // has toggled the center-closure lever on.
    let centersOpen = params.mainLetterCenters; // usually 3
    let closureOperational = false;
    if (params.closeOneCenter && closureFeasibleYear !== null) {
      const operationalYear =
        closureFeasibleYear + params.closureLeadTimeYears;
      if (y >= operationalYear) {
        centersOpen = params.mainLetterCenters - 1;
        closureOperational = true;
        if (closureOperationalYear === null) closureOperationalYear = y;
      }
    }

    // Night shift headcount scales down with volume.
    const nightWorkersY = params.nightShiftWorkers * volumeFactor;
    const dayWorkersY = params.dayShiftWorkers; // B-Post day-shift baseline

    const nightEliminatedNow =
      params.eliminateNightShifts && y >= params.eliminateNightShiftsYear;

    let nightShiftCost: number;
    let dayShiftCost: number;
    let nightShiftHeadcount: number;
    let dayShiftHeadcount: number;

    const nightShiftHours =
      params.hoursPerShift * params.workingDaysPerYear;

    if (nightEliminatedNow) {
      // Night workers shift onto the day rota at the lower wage.
      nightShiftCost = 0;
      dayShiftCost =
        ((dayWorkersY + nightWorkersY) *
          params.dayShiftWage *
          nightShiftHours) /
        1e6;
      nightShiftHeadcount = 0;
      dayShiftHeadcount = Math.round(dayWorkersY + nightWorkersY);
    } else {
      nightShiftCost =
        (nightWorkersY * params.nightShiftWage * nightShiftHours) / 1e6;
      dayShiftCost =
        (dayWorkersY * params.dayShiftWage * nightShiftHours) / 1e6;
      nightShiftHeadcount = Math.round(nightWorkersY);
      dayShiftHeadcount = Math.round(dayWorkersY);
    }

    // Stop-overdelivering only changes night cost while night shifts exist.
    if (params.stopOverdelivering && !nightEliminatedNow) {
      nightShiftCost *= 1 - 0.05;
    }

    // Manual sorting (the residual 5% by hand) scales with letter volume.
    const manualSortingCostY = params.manualSortingCost * volumeFactor;

    // Building infra scales with centers currently open.
    const buildingCostY = params.buildingCostPerCenter * centersOpen;
    const buildingStaffHeadcount =
      params.buildingStaffPerCenter * centersOpen;
    const buildingStaffCostY =
      (buildingStaffHeadcount * params.buildingStaffCost) / 1e6;

    // Transport baseline, with +10% penalty when running on 2 centers and
    // −3% savings if letterbox collection is moved earlier (overdelivering).
    let transportCostY = params.transportCostBase;
    if (closureOperational) {
      transportCostY *= 1 + params.transportCostIncreaseOnClosure;
    }
    if (params.stopOverdelivering) {
      transportCostY *= 1 - 0.03;
    }

    const totalSortingCost =
      nightShiftCost +
      dayShiftCost +
      manualSortingCostY +
      buildingCostY +
      buildingStaffCostY +
      transportCostY;

    // ---- Revenue & EBIT ----
    const letterPriceY =
      params.letterPricePerUnit * Math.pow(1 + params.letterPriceIncrease, y);
    const letterRevenueY = annualLetters * letterPriceY; // CHF M
    const parcelRevenueGrossY = annualParcels * params.parcelPricePerUnit; // CHF M

    // Capacity crunch: parcel centers from 1999 can't absorb >6% growth
    // without the renovation. The 5% revenue hit kicks in from year 3
    // onwards to reflect ramp into the ceiling.
    const crunchTriggered =
      !params.investInParcelInfra &&
      params.parcelGrowthRate > 0.06 &&
      y >= 3;
    if (crunchTriggered && parcelCapacityCrunchYear === null) {
      parcelCapacityCrunchYear = y;
    }
    const parcelRevenueY = crunchTriggered
      ? parcelRevenueGrossY * 0.95
      : parcelRevenueGrossY;

    // New business revenue ramps linearly across the horizon.
    const newBusinessRevenueY = params.expandNewBusiness
      ? (params.newBusinessTargetRevenue * y) / HORIZON_YEARS
      : 0;

    const letterEbitY = letterRevenueY * params.letterEbitMargin;
    const parcelEbitY = parcelRevenueY * params.parcelEbitMargin;
    const newBusinessEbitY =
      newBusinessRevenueY * params.newBusinessEbitMargin;

    if (letterEbitY < 0 && letterEbitNegativeYear === null) {
      letterEbitNegativeYear = y;
    }

    // Parcel renovation capex, spread evenly over the renovation window.
    let investmentCostY = 0;
    if (params.investInParcelInfra) {
      const start = params.parcelRenovationStartYear;
      const end = start + params.parcelRenovationYears - 1;
      if (y >= start && y <= end) {
        investmentCostY =
          (params.parcelRenovationCost * 3) / params.parcelRenovationYears;
      }
    }

    const totalEbit =
      letterEbitY + parcelEbitY + newBusinessEbitY - investmentCostY;

    runningCost += totalSortingCost;
    runningEbit += totalEbit;
    cumulativeSortingCost.push(runningCost);
    cumulativeEbit.push(runningEbit);

    years.push({
      year: y,
      letterVolumeMillions: lettersPerDayY,
      parcelVolumeThousands: parcelsPerDayY,
      annualLetters,
      annualParcels,
      nightShiftCost,
      dayShiftCost,
      manualSortingCost: manualSortingCostY,
      buildingCost: buildingCostY,
      buildingStaffCost: buildingStaffCostY,
      transportCost: transportCostY,
      totalSortingCost,
      letterRevenue: letterRevenueY,
      parcelRevenue: parcelRevenueY,
      newBusinessRevenue: newBusinessRevenueY,
      letterEbit: letterEbitY,
      parcelEbit: parcelEbitY,
      newBusinessEbit: newBusinessEbitY,
      investmentCost: investmentCostY,
      totalEbit,
      nightShiftHeadcount,
      dayShiftHeadcount,
      buildingStaffHeadcount,
      deliveryStaff: DELIVERY_STAFF,
      closureFeasible: feasibleThisYear,
      closureOperational,
      centersOpen,
      parcelCapacityCrunch: crunchTriggered,
      letterPrice: letterPriceY,
    });
  }

  return {
    scenario,
    years,
    cumulativeSortingCost,
    cumulativeEbit,
    closureOperationalYear,
    closureFeasibleYear,
    letterEbitTurnsNegativeYear: letterEbitNegativeYear,
    parcelCapacityCrunchYear,
  };
}

export function simulate(
  params: SimulationParameters,
): SimulationResults {
  return {
    horizonYears: HORIZON_YEARS,
    scenarios: {
      statusQuo: runScenario(params, "statusQuo"),
      nightOnly: runScenario(params, "nightOnly"),
      closureOnly: runScenario(params, "closureOnly"),
      combined: runScenario(params, "combined"),
    },
  };
}

// ---- Derived metrics for the summary cards ----

export interface SummaryMetrics {
  cumulativeSavingsVsStatusQuo: number; // CHF M
  closureFeasibleYear: number | null;
  workforceReduction: number;
  cumulativeEbit: number; // CHF M (combined scenario)
  breakEvenYear: number | null;
  letterVolumeYear10: number; // millions / day
  parcelVolumeYear10: number; // thousands / day
}

export function computeSummary(results: SimulationResults): SummaryMetrics {
  const sq = results.scenarios.statusQuo;
  const combined = results.scenarios.combined;

  const lastIdx = results.horizonYears;
  const cumulativeSavings =
    sq.cumulativeSortingCost[lastIdx] -
    combined.cumulativeSortingCost[lastIdx];

  // Total workforce start vs year 10 under the combined scenario.
  const start = combined.years[0];
  const end = combined.years[lastIdx];
  const workforceStart =
    start.nightShiftHeadcount +
    start.dayShiftHeadcount +
    start.buildingStaffHeadcount;
  const workforceEnd =
    end.nightShiftHeadcount +
    end.dayShiftHeadcount +
    end.buildingStaffHeadcount;
  const workforceReduction = Math.max(0, workforceStart - workforceEnd);

  // Break-even: first year where cumulative savings > any incremental EBIT
  // drag from capex under the combined scenario. We treat it as the first
  // year where combined cumulative sorting cost is below status quo by
  // more than the cumulative capex invested up to that point.
  let breakEvenYear: number | null = null;
  let cumulativeCapex = 0;
  for (let i = 0; i <= lastIdx; i++) {
    cumulativeCapex += combined.years[i].investmentCost;
    const savingsSoFar =
      sq.cumulativeSortingCost[i] - combined.cumulativeSortingCost[i];
    if (savingsSoFar >= cumulativeCapex && savingsSoFar > 0) {
      breakEvenYear = i;
      break;
    }
  }

  return {
    cumulativeSavingsVsStatusQuo: cumulativeSavings,
    closureFeasibleYear: combined.closureFeasibleYear,
    workforceReduction,
    cumulativeEbit: combined.cumulativeEbit[lastIdx],
    breakEvenYear,
    letterVolumeYear10: end.letterVolumeMillions,
    parcelVolumeYear10: end.parcelVolumeThousands,
  };
}
