/**
 * Simplified Canada Child Benefit (CCB) and retirement growth helpers for the demo.
 * CCB uses July 2025–June 2026 payment year parameters (based on 2024 tax year).
 * Source: CRA CCB calculation sheet.
 */

// CCB 2025–2026: max annual benefit per child (before income reduction)
const CCB_MAX_UNDER_6 = 7_997;
const CCB_MAX_6_TO_17 = 6_748;

const CCB_AFNI_THRESHOLD = 37_487;
const CCB_SECOND_TIER_AFNI = 81_222;

// First tier: reduction % of (AFNI - 37_487) by number of children
const CCB_RATE_TIER1: Record<number, number> = {
  1: 0.07,
  2: 0.135,
  3: 0.19,
  4: 0.23,
};
// Second tier: fixed amount + rate * (AFNI - 81_222)
const CCB_FIXED_TIER2: Record<number, number> = {
  1: 3_061,
  2: 5_904,
  3: 8_310,
  4: 10_059,
};
const CCB_RATE_TIER2: Record<number, number> = {
  1: 0.032,
  2: 0.057,
  3: 0.08,
  4: 0.095,
};

function getRates(numChildren: number) {
  const n = Math.min(Math.max(numChildren, 1), 4);
  return {
    tier1: CCB_RATE_TIER1[n],
    fixedTier2: CCB_FIXED_TIER2[n],
    tier2: CCB_RATE_TIER2[n],
  };
}

/**
 * Estimated annual CCB (before monthly division).
 * Uses Adjusted Family Net Income ≈ familyNetIncome (simplified; no UCCB/RDSP adjustments).
 */
export function estimateCCBAnnual(
  familyNetIncome: number,
  childrenUnder6: number,
  children6To17: number
): number {
  const totalChildren = childrenUnder6 + children6To17;
  if (totalChildren <= 0) return 0;

  const maxAnnual =
    childrenUnder6 * CCB_MAX_UNDER_6 + children6To17 * CCB_MAX_6_TO_17;
  const afni = Math.max(0, familyNetIncome);
  const { tier1, fixedTier2, tier2 } = getRates(totalChildren);

  if (afni <= CCB_AFNI_THRESHOLD) return maxAnnual;

  let reduction = 0;
  if (afni <= CCB_SECOND_TIER_AFNI) {
    reduction = (afni - CCB_AFNI_THRESHOLD) * tier1;
  } else {
    reduction =
      (CCB_SECOND_TIER_AFNI - CCB_AFNI_THRESHOLD) * tier1 +
      fixedTier2 +
      (afni - CCB_SECOND_TIER_AFNI) * tier2;
  }

  return Math.max(0, maxAnnual - reduction);
}

/** Monthly CCB (annual / 12). */
export function estimateCCBMonthly(
  familyNetIncome: number,
  childrenUnder6: number,
  children6To17: number
): number {
  return estimateCCBAnnual(familyNetIncome, childrenUnder6, children6To17) / 12;
}

/**
 * Future value of a one-time contribution after n years at annual growth rate r.
 * FV = PV * (1 + r)^n
 */
export function futureValue(
  presentValue: number,
  years: number,
  annualGrowthRate: number
): number {
  if (years <= 0) return presentValue;
  return presentValue * Math.pow(1 + annualGrowthRate, years);
}
