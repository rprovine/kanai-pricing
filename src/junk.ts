/**
 * Junk removal pricing — 2026 Kanai's rate sheet.
 *
 * Single source of truth for:
 *   - Truckload pricing (15 CY truck, Minimum → Full)
 *   - Environmental fees (mattress, freon, e-waste, tires, batteries, etc.)
 *   - Other rates (carpet demo, hot tubs, pianos, towing, etc.)
 *   - Dump location per-ton rates
 *   - Labor calc (included vs extra crew hours)
 *   - Free Estimate Closing Bonus tier table
 *   - Free Estimate vs Est&Rem distinction (only free estimates earn
 *     the bonus per the EOD repo's rule)
 *
 * Customer-facing booking, the crew app's on-site quote, and
 * /api/estimates respond all flow through these helpers. Owners can
 * override any rate in /settings → Junk pricing (per-app); the
 * defaults below are the printed rate-sheet values.
 */

// ─── Truckload pricing ───────────────────────────────────────────────
// 15 Cubic Yard Truck Load Pricing (12' L × 7' W × 4' H)
export const LOAD_PRICES: Record<string, number> = {
  Minimum: 187,
  "1/8": 315,
  "1/6": 385,
  "1/4": 455,
  "1/3": 525,
  "3/8": 595,
  "1/2": 675,
  "5/8": 745,
  "2/3": 795,
  "3/4": 855,
  "5/6": 895,
  "7/8": 935,
  Full: 980,
};

export const FRACTION_VALUES: Record<string, number> = {
  None: 0,
  Minimum: 0.0625,
  "1/8": 0.125,
  "1/6": 0.167,
  "1/4": 0.25,
  "1/3": 0.333,
  "3/8": 0.375,
  "1/2": 0.5,
  "5/8": 0.625,
  "2/3": 0.667,
  "3/4": 0.75,
  "5/6": 0.833,
  "7/8": 0.875,
  Full: 1.0,
};

export const FRACTION_OPTIONS = [
  "None", "Minimum", "1/8", "1/6", "1/4", "1/3", "3/8",
  "1/2", "5/8", "2/3", "3/4", "5/6", "7/8", "Full",
] as const;

// ─── Dumpster rental (same as dispatch_tasks pricing — kept here so
// the on-site estimator can quote a dumpster alongside a haul) ───────
export const DUMPSTER_PRICES = {
  "15yd": { short: 800, long: 850, label: "15 Yard (1-2 day: $800 / 3-5 day: $850)" },
  "20yd": { short: 850, long: 900, label: "20 & 25 Yard (1-2 day: $850 / 3-5 day: $900)" },
  "25yd": { short: 850, long: 900, label: "20 & 25 Yard (1-2 day: $850 / 3-5 day: $900)" },
  "30yd": { short: 950, long: 1000, label: "30 Yard (1-2 day: $950 / 3-5 day: $1,000)" },
} as const;

// ─── Environmental fees (per the 2026 rate sheet) ────────────────────
export const ENV_FEES = {
  freon: 52.50,           // per unit (AC, refrigerator, water dispenser, mini fridge, freezer)
  ewaste: 1.00,           // per lb (TV, computer, etc.)
  // Mattress / box spring: $50 → $100 a piece for rising disposal costs (Reno
  // 2026-11-17), the same $100 each the dumpster side already charges. A set
  // is the two pieces, so $200.
  mattressSingle: 100.00, // per mattress OR box spring
  mattressSet: 200.00,    // mattress + box spring as a pair
  tire: 36.75,            // standard with rim
  tireNoRim: 31.50,
  tireSemiTractor: 150.00,
  bike: 10.50,
  // Car battery. $20 through v0.11.0; Brandon was quoting $25 off the field
  // sheet and Reno confirmed that as the rate (2026-09-19). Raising it here
  // moves it for EVERY junk quote — Holo, Kilo, and the public site.
  battery: 25.00,         // (golf-cart+ starts at $40 — handled in OTHER_RATES)
  dirtbike: 150.00,       // starting
  motorcycle: 250.00,     // moped / motorcycle, starting
  carTruck: 250.00,       // car/truck removal starting
  fluorescentLight: 2.50, // per bulb
  wetPaint1gal: 25.00,
  wetPaint5gal: 75.00,
  waterHeater: 42.00,
  waterHeaterLarge: 90.00,// industrial, starting
  // Hazmat, junk-side only. The DUMPSTER surcharge catalog bills a propane
  // tank at $150 — a bin drop-off where the tank is one item among a load the
  // customer filled themselves. Junk crews handle, segregate and transport the
  // tanks by hand to a hazmat site, and that bills more. Landed at $500 on
  // 2026-09-19 and corrected to $300 the next day, once Reno priced a real
  // six-tank pile (Brandan Lee, Pearl City) rather than a hypothetical one.
  // Still deliberately NOT the dumpster's $150; don't reconcile the two.
  propaneTank: 300.00,
  fireExtinguisher: 100.00, // same as the dumpster catalog
  // Solar panel: $120 a panel ON TOP of the load size — the panel still takes
  // up truck space and is priced by volume like anything else; this is the
  // disposal on top (Reno 2026-12-04, was $40 in the Workiz pricebook).
  solarPanel: 120.00,     // per panel
} as const;

export const OTHER_RATES = {
  carpetDemo: 3.00,       // per sq ft
  basketballHoop: 125.00,
  bedBugs: 600.00,        // starting (job-specific quote required)
  carTowing: 200.00,      // starting
  constructionDebris: 100.00, // additional
  golfCart: 500.00,       // per cart — reflects haul + recycle costs (Reno 2026-05-25)
  greenWaste: 100.00,     // additional per load
  haulingPerHour: 100.00, // per person per hour, 3-hour minimum
  hotTub: 500.00,         // starting
  paintedConcrete: 400.00,// additional
  pianoRemoval: 250.00,   // starting (piano size-dependent)
  fridgeCleanOut: 400.00, // flat fee to empty spoiled food ourselves (separate from + on top of the $52.50 freon disposal fee); Reno 2026-07-14
  shedDemo: 400.00,       // starting (size-dependent)
} as const;

// ─── Dump locations & per-ton rates ─────────────────────────────────
// Subset of dispatch_dump_locations that's commonly used by the junk
// side. The dispatch table holds the canonical address + minimum-tons
// per site; these are the rate-sheet defaults so the estimator can
// compute a quote without a DB roundtrip.
export const DUMP_LOCATIONS: Record<string, { perTon: number; label: string }> = {
  "H-Power": { perTon: 100, label: "H-Power ($100/ton)" },
  "Keehi": { perTon: 124, label: "Keehi ($124/ton)" },
  "ABC": { perTon: 140, label: "ABC ($140/ton)" },
  "West Oahu": { perTon: 17, label: "West Oahu ($17/ton)" },
  "Hawaiian Earth": { perTon: 80, label: "Hawaiian Earth ($80/ton)" },
  "Metals": { perTon: 40, label: "Metals — credit $40/ton" },
  "PVT": { perTon: 105, label: "PVT ($105/ton)" },
  "Island Demo": { perTon: 90, label: "Island Demo ($90/ton)" },
};

// ─── Labor & weight ─────────────────────────────────────────────────
const FULL_TRUCK_LBS = 3500;
export const LABOR_RATE = 100;          // $/hour/person beyond the included
export const INCLUDED_HOURS = 2;         // hours of labor included in a full truck
export const INCLUDED_CREW = 2;          // people included in the labor pool

// ─── Labor auto-estimation (Kilo's difficulty model, promoted in v0.3
// to be the canonical labor-estimation approach across the ecosystem).
// Estimators pick a truck fraction + difficulty rating and get a
// suggested labor-hours number; the customer's labor cost is then
// whatever EXCEEDS the included 2hrs × 2-crew baseline. ──────────────
export type Difficulty = "easy" | "moderate" | "difficult";

/** Hours of labor a full crew is expected to take per truck fraction. */
export const LABOR_HOURS_BY_FRACTION: Record<string, number> = {
  None: 0,
  Empty: 0,
  Minimum: 0.5,
  "1/8": 0.5,
  "1/6": 0.5,
  "1/4": 0.75,
  "1/3": 1.0,
  "3/8": 1.0,
  "1/2": 1.25,
  "5/8": 1.5,
  "2/3": 1.5,
  "3/4": 1.75,
  "5/6": 1.75,
  "7/8": 2.0,
  Full: 2.0,
};

/** Multiplier applied on top of the base hours from LABOR_HOURS_BY_FRACTION. */
export const DIFFICULTY_LABOR_MULTIPLIERS: Record<Difficulty, number> = {
  easy: 1.0,
  moderate: 1.3,
  difficult: 1.7,
};

/**
 * Auto-estimate labor hours for a given truck fraction + difficulty.
 * Multi-load aware: each full load adds 2 hours, then the remainder
 * fraction adds its own LABOR_HOURS_BY_FRACTION lookup. Returns a
 * value rounded to 0.1.
 */
export function estimateLaborHours(
  truckFraction: string | null | undefined,
  truckFullLoads: number | string | null | undefined = 0,
  difficulty: Difficulty | string | null | undefined = "easy",
): number {
  const fullLoads = Number(truckFullLoads) || 0;
  let baseHours = fullLoads * 2;
  const remainderKey = truckFraction || "None";
  if (remainderKey !== "None" && remainderKey !== "Empty") {
    baseHours += LABOR_HOURS_BY_FRACTION[remainderKey] ?? LABOR_HOURS_BY_FRACTION["1/2"];
  }
  const multiplier = DIFFICULTY_LABOR_MULTIPLIERS[(difficulty || "easy") as Difficulty] ?? 1.0;
  return Math.round(baseHours * multiplier * 10) / 10;
}

/**
 * Cost of labor BEYOND the included 2hrs × 2-crew baseline.
 *   - Extra hours past the included 2 are billed at LABOR_RATE per
 *     person, for up to INCLUDED_CREW people.
 *   - Crew members beyond INCLUDED_CREW are billed at LABOR_RATE for
 *     all estimated hours (not just the extra portion).
 * Returns dollars, rounded to the cent.
 */
export function calculateLaborCost(
  estimatedHours: number | string | null | undefined,
  crewSize: number | string | null | undefined = INCLUDED_CREW,
): number {
  const hours = Number(estimatedHours) || 0;
  const crew = Number(crewSize) || INCLUDED_CREW;
  if (hours <= 0 || crew <= 0) return 0;
  // Initial allowance: up to INCLUDED_CREW people for INCLUDED_HOURS
  // hours, baked into the truck price. EVERY person-hour beyond that
  // allowance bills at LABOR_RATE — $100/hr per person, all crew, no
  // per-hour cap (Reno 2026-07-06: all additional labor is $100/hr/person).
  const includedPersonHours = Math.min(crew, INCLUDED_CREW) * INCLUDED_HOURS;
  const billablePersonHours = Math.max(0, crew * hours - includedPersonHours);
  return Math.round(billablePersonHours * LABOR_RATE * 100) / 100;
}

// ─── Hauling / labor-only jobs ──────────────────────────────────────
// Some jobs are pure labor — a crew hauls/moves material with NO truck
// volume to price against (truck fraction "Empty"). The truckload labor
// model above gives away the first 2 crew × 2 hours as "included in the
// truck price," which is correct when there IS a truck base price to
// bundle them into — but on a labor-only haul that base is $0, so those
// crew-hours get discounted to nothing and the job under-bills (Dena
// J403, 2026-07-06: 3 crew × 3 hrs read $700 instead of $900, and the
// lead had to hand-add a $200 line every time). Hauling bills every
// person for every hour at the flat rate with a 3-hour minimum — no
// "included" giveaway. This is the OTHER_RATES.haulingPerHour rule made
// a first-class calculator.

/** Minimum billable hours on a hauling / labor-only job. */
export const HAULING_MIN_HOURS = 3;

/**
 * Labor cost for a pure hauling / labor-only job: every crew member is
 * billed for every hour at LABOR_RATE, with a HAULING_MIN_HOURS floor.
 * No included-hours or included-crew giveaway (there's no truck base to
 * bundle them into). Returns dollars, rounded to the cent.
 *
 *   3 crew × 3 hrs → 3 × 3 × $100 = $900
 *   2 crew × 1 hr  → billed at the 3-hr minimum → 2 × 3 × $100 = $600
 */
export function calculateHaulingCost(
  estimatedHours: number | string | null | undefined,
  crewSize: number | string | null | undefined = INCLUDED_CREW,
  minHours: number = HAULING_MIN_HOURS,
): number {
  const hours = Number(estimatedHours) || 0;
  const crew = Number(crewSize) || INCLUDED_CREW;
  if (hours <= 0 || crew <= 0) return 0;
  const billedHours = Math.max(hours, minHours || 0);
  return Math.round(billedHours * crew * LABOR_RATE * 100) / 100;
}

// ─── Hawaii tax ─────────────────────────────────────────────────────
/** Decimal form, for multiplication (e.g. subtotal * HI_TAX_RATE). */
export const HI_TAX_RATE = 0.04712;
/** Percentage form, for display (e.g. "Tax (4.712%)"). */
export const HI_TAX_PERCENT = 4.712;

// ─── Free-Estimate closing bonus tiers (per the EOD repo) ───────────
// Bonus is paid to the tech who gave the FREE estimate, regardless
// of who did the removal. Est&Rem (estimate-and-removal combos)
// don't qualify for the bonus — only standalone free estimates.
//
// Monthly qualification: tech must close 30%+ of their decided
// estimates (won + lost + expired + cancelled) to earn ANY bonus.
// Open estimates don't count toward the ratio.
export const ESTIMATE_BONUS_TIERS: { min: number; max: number; bonus: number }[] = [
  { min: 0,      max: 500,    bonus: 10  },
  { min: 500,    max: 1000,   bonus: 15  },
  { min: 1000,   max: 2500,   bonus: 25  },
  { min: 2500,   max: 5000,   bonus: 40  },
  { min: 5000,   max: 10000,  bonus: 60  },
  { min: 10000,  max: 25000,  bonus: 100 },
  { min: 25000,  max: 50000,  bonus: 150 },
  { min: 50000,  max: Infinity, bonus: 200 },
];

export const BONUS_QUALIFICATION_PCT = 0.30;

// ─── Helpers ────────────────────────────────────────────────────────

export function estimateWeight(truckFraction: string | null | undefined, truckFullLoads: number | string | null | undefined): number {
  const fracVal = FRACTION_VALUES[truckFraction || "None"] || 0;
  const fullLoadLbs = (Number(truckFullLoads) || 0) * FULL_TRUCK_LBS;
  return Math.round(fracVal * FULL_TRUCK_LBS + fullLoadLbs);
}

export function calculateDumpFee(location: string | null | undefined, weightLbs: number): number {
  if (!location || !DUMP_LOCATIONS[location]) return 0;
  const tons = weightLbs / 2000;
  return Math.round(DUMP_LOCATIONS[location].perTon * tons * 100) / 100;
}

/**
 * Bonus tier lookup. Returns the dollar payout for a single won
 * estimate at the given job revenue. The monthly qualification
 * percentage is enforced separately by the bonus calc job that
 * walks an estimator's monthly tracker history.
 */
export function bonusForRevenue(jobRevenue: number): number {
  for (const tier of ESTIMATE_BONUS_TIERS) {
    if (jobRevenue >= tier.min && jobRevenue < tier.max) return tier.bonus;
  }
  return 0;
}

/**
 * Inputs the on-site wizard collects + bookings forms send. Mirrors
 * the EstimateWizard's form-data shape so the existing form can be
 * pointed at /api/estimates with minimal payload changes.
 */
export type JunkEstimateInput = {
  truckFraction?: string;
  truckFullLoads?: number | string;
  dumpster15Count?: number | string;
  dumpster20Count?: number | string;
  dumpster25Count?: number | string;
  dumpster30Count?: number | string;
  // Environmental fee counts (mirroring the form's field names)
  freonCount?: number | string;
  ewasteLbs?: number | string;
  mattressSingleCount?: number | string;
  mattressSetCount?: number | string;
  tireWithRimCount?: number | string;
  tireNoRimCount?: number | string;
  tireSemiCount?: number | string;
  bikeCount?: number | string;
  batteryCount?: number | string;
  dirtbikeCount?: number | string;
  motorcycleCount?: number | string;
  carTruckCount?: number | string;
  /** Golf cart count — flat $500/cart per OTHER_RATES.golfCart. */
  golfCartCount?: number | string;
  fluorescentCount?: number | string;
  wetPaint1galCount?: number | string;
  wetPaint5galCount?: number | string;
  waterHeaterCount?: number | string;
  waterHeaterLargeCount?: number | string;
  /** Propane tanks — $300/tank hazmat handling. See ENV_FEES.propaneTank. */
  propaneTankCount?: number | string;
  /** Solar panels — $120/panel on top of the load size. See ENV_FEES.solarPanel. */
  solarPanelCount?: number | string;
  fireExtinguisherCount?: number | string;
  greenWasteCount?: number | string;
  carpetDemoSqft?: number | string;
  // Labor + crew
  crewSize?: number | string;
  estimatedHours?: number | string;
  /**
   * Hauling / labor-only job. Zeroes the truck-volume base and bills
   * every crew member for every hour at LABOR_RATE (3-hr minimum) with
   * no included-hours giveaway. Use for pure-labor hauls with an
   * "Empty" truck fraction.
   */
  haulingOnly?: boolean;
  /**
   * Optional. When set AND `estimatedHours` is not, hours are auto-
   * estimated via `estimateLaborHours(truckFraction, truckFullLoads,
   * difficulty)`. If `estimatedHours` is also set, it wins and
   * difficulty is informational only.
   */
  difficulty?: Difficulty | string;
  // Dump
  dumpLocation?: string;
  overrideWeight?: number | string;
  // Money adjustments
  discount?: number | string;
};

export type JunkEstimateResult = {
  basePrice: number;          // truck + dumpsters
  truckPrice: number;
  dumpsterPrice: number;
  envFees: number;
  envBreakdown: Record<string, number>;
  laborCost: number;
  /**
   * Estimated operational dump cost. NEVER charged to the customer
   * and NEVER rolled into subtotal/tax/total. Returned for internal
   * accounting / margin tracking only. The actual dump cost is
   * captured per-receipt at job completion and isn't known at
   * quote time.
   */
  dumpFee: number;
  weightLbs: number;
  discount: number;
  /** basePrice + envFees + laborCost − discount. Dump fee excluded. */
  subtotal: number;
  tax: number;
  total: number;
};

/**
 * The canonical junk-removal estimator. Returns a complete breakdown
 * so /q/[slug] can render every line item and /api/estimates can
 * persist the components alongside the headline total.
 *
 * Never throws — returns a zeroed result on bad input so the caller
 * doesn't have to wrap every render in try/catch.
 */
export function calculateJunkEstimate(input: JunkEstimateInput): JunkEstimateResult {
  try {
    const fraction = input.truckFraction || "None";
    const fullLoads = Number(input.truckFullLoads) || 0;

    let truckPrice = 0;
    if (fraction !== "None" && LOAD_PRICES[fraction] != null) {
      truckPrice += LOAD_PRICES[fraction];
    }
    if (fullLoads > 0) truckPrice += fullLoads * LOAD_PRICES.Full;

    // Dumpsters use the 3-5 day (long) rate as the default estimate.
    const d15 = (Number(input.dumpster15Count) || 0) * DUMPSTER_PRICES["15yd"].long;
    const d20 = (Number(input.dumpster20Count) || 0) * DUMPSTER_PRICES["20yd"].long;
    const d25 = (Number(input.dumpster25Count) || 0) * DUMPSTER_PRICES["25yd"].long;
    const d30 = (Number(input.dumpster30Count) || 0) * DUMPSTER_PRICES["30yd"].long;
    const dumpsterPrice = d15 + d20 + d25 + d30;

    const basePrice = truckPrice + dumpsterPrice;

    const envBreakdown: Record<string, number> = {
      freon: (Number(input.freonCount) || 0) * ENV_FEES.freon,
      ewaste: (Number(input.ewasteLbs) || 0) * ENV_FEES.ewaste,
      mattressSingle: (Number(input.mattressSingleCount) || 0) * ENV_FEES.mattressSingle,
      mattressSet: (Number(input.mattressSetCount) || 0) * ENV_FEES.mattressSet,
      tireWithRim: (Number(input.tireWithRimCount) || 0) * ENV_FEES.tire,
      tireNoRim: (Number(input.tireNoRimCount) || 0) * ENV_FEES.tireNoRim,
      tireSemi: (Number(input.tireSemiCount) || 0) * ENV_FEES.tireSemiTractor,
      bikes: (Number(input.bikeCount) || 0) * ENV_FEES.bike,
      batteries: (Number(input.batteryCount) || 0) * ENV_FEES.battery,
      dirtbikes: (Number(input.dirtbikeCount) || 0) * ENV_FEES.dirtbike,
      motorcycles: (Number(input.motorcycleCount) || 0) * ENV_FEES.motorcycle,
      carTruck: (Number(input.carTruckCount) || 0) * ENV_FEES.carTruck,
      golfCart: (Number(input.golfCartCount) || 0) * OTHER_RATES.golfCart,
      fluorescent: (Number(input.fluorescentCount) || 0) * ENV_FEES.fluorescentLight,
      wetPaint1gal: (Number(input.wetPaint1galCount) || 0) * ENV_FEES.wetPaint1gal,
      wetPaint5gal: (Number(input.wetPaint5galCount) || 0) * ENV_FEES.wetPaint5gal,
      waterHeater: (Number(input.waterHeaterCount) || 0) * ENV_FEES.waterHeater,
      waterHeaterLarge: (Number(input.waterHeaterLargeCount) || 0) * ENV_FEES.waterHeaterLarge,
      propaneTank: (Number(input.propaneTankCount) || 0) * ENV_FEES.propaneTank,
      fireExtinguisher: (Number(input.fireExtinguisherCount) || 0) * ENV_FEES.fireExtinguisher,
      solarPanel: (Number(input.solarPanelCount) || 0) * ENV_FEES.solarPanel,
      greenWaste: (Number(input.greenWasteCount) || 0) * OTHER_RATES.greenWaste,
      carpetDemo: (Number(input.carpetDemoSqft) || 0) * OTHER_RATES.carpetDemo,
    };
    const envFees = Object.values(envBreakdown).reduce((s, v) => s + v, 0);

    // Labor — 2 hours of 2-person labor is included with a full truck.
    // Beyond that, $100/hr per extra person.
    //
    // If the caller didn't pass estimatedHours but DID pass a
    // difficulty, auto-estimate via the labor-difficulty model
    // (v0.3+, originally from Kilo). Explicit estimatedHours always
    // wins. Default difficulty is "easy" which produces the same
    // numbers as v0.2 for typical inputs (a Full truck on easy =
    // 2 hours = INCLUDED_HOURS, so labor cost stays $0).
    const crewSize = Number(input.crewSize) || INCLUDED_CREW;
    const explicitHours = parseFloat(String(input.estimatedHours || "0")) || 0;
    const estimatedHours = explicitHours > 0
      ? explicitHours
      : (input.difficulty != null
          ? estimateLaborHours(input.truckFraction, input.truckFullLoads, input.difficulty as Difficulty)
          : 0);
    // Hauling / labor-only mode: no truck-volume base, every crew member
    // billed for every hour (3-hr minimum) with no included-hours giveaway.
    const haulingOnly = input.haulingOnly === true;
    const laborCost = haulingOnly
      ? calculateHaulingCost(estimatedHours, crewSize)
      : calculateLaborCost(estimatedHours, crewSize);
    const effectiveBasePrice = haulingOnly ? 0 : basePrice;

    const weightLbs = estimateWeight(fraction, input.truckFullLoads);
    // Dump fee is operational — Kanai's cost, never charged to the
    // customer. Computed here so the breakdown can show it to
    // dispatch for margin tracking, but explicitly EXCLUDED from
    // subtotal/tax/total. (Per business rule: estimated dump cost
    // is meaningless at quote time anyway — the real number comes
    // off the receipt at the dump after the job's done.)
    const dumpFee = calculateDumpFee(input.dumpLocation, Number(input.overrideWeight) || weightLbs);
    const discount = Number(input.discount) || 0;
    const subtotal = Math.max(0, effectiveBasePrice + envFees + laborCost - discount);
    const tax = Math.round(subtotal * HI_TAX_RATE * 100) / 100;
    const total = Math.round((subtotal + tax) * 100) / 100;

    return {
      basePrice: effectiveBasePrice, truckPrice, dumpsterPrice,
      envFees, envBreakdown,
      laborCost,
      dumpFee, weightLbs,
      discount, subtotal, tax, total,
    };
  } catch {
    return {
      basePrice: 0, truckPrice: 0, dumpsterPrice: 0,
      envFees: 0, envBreakdown: {},
      laborCost: 0,
      dumpFee: 0, weightLbs: 0,
      discount: 0, subtotal: 0, tax: 0, total: 0,
    };
  }
}
