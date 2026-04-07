// Simple Canadian (Federal + Ontario) combined marginal tax engine for 2026 demo.
// Uses explicit 2026 first-band rates:
// - Federal: 14% on the first $58,523
// - Ontario: 5.05% on the first $53,891

export const BASE_INCOME = 85_000;

export const RRSP_MAX_FOR_SLIDER = 10_000;
export const RRSP_ROOM = 12_000;
export const FHSA_ROOM = 8_000;

export const TFSA_LIMIT_2026 = 7_000;
export const RRSP_LIMIT_2026 = 33_810;

export const FEDERAL_RATE_2026_FIRST = 0.14;
export const ONTARIO_RATE_2026_FIRST = 0.0505;

type TaxBracket = {
  upTo: number | null; // null = no upper bound
  rate: number; // e.g. 0.1905 for 19.05%
};

// For demo, we keep higher bands as approximated combined marginal rates
// while making the first band exactly match 14% + 5.05% = 19.05%.
const COMBINED_BRACKETS: TaxBracket[] = [
  { upTo: 53_891, rate: FEDERAL_RATE_2026_FIRST + ONTARIO_RATE_2026_FIRST }, // 19.05%
  { upTo: 58_523, rate: 0.2315 },
  { upTo: 94_907, rate: 0.2965 },
  { upTo: 107_785, rate: 0.3148 },
  { upTo: 150_000, rate: 0.4341 },
  // Approximate top band for demo purposes
  { upTo: null, rate: 0.48 },
];

export function calculateTax(taxableIncome: number): number {
  let remaining = Math.max(taxableIncome, 0);
  let lowerBound = 0;
  let tax = 0;

  for (const bracket of COMBINED_BRACKETS) {
    if (remaining <= 0) break;
    const upper = bracket.upTo ?? remaining + lowerBound;
    const span = Math.min(remaining, upper - lowerBound);
    tax += span * bracket.rate;
    remaining -= span;
    lowerBound = upper;
  }

  return tax;
}

export function calculateRefund(options: {
  income?: number;
  rrspContribution: number;
  fhsaContribution: number;
  extraManualBoostCents?: number;
  rrspLimit?: number;
}): number {
  const {
    income = BASE_INCOME,
    rrspContribution,
    fhsaContribution,
    extraManualBoostCents = 0,
    rrspLimit = RRSP_LIMIT_2026,
  } = options;

  const effectiveRrsp = Math.min(rrspContribution, rrspLimit);

  const baselineTax = calculateTax(income);
  const optimizedTax = calculateTax(
    income - effectiveRrsp - fhsaContribution,
  );

  const taxSaved = Math.max(0, baselineTax - optimizedTax);
  const totalRefund = taxSaved + extraManualBoostCents / 100;

  return totalRefund;
}

// Next 43.41% "cliff" threshold for demo purposes.
export const NEXT_HIGH_BRACKET_THRESHOLD = 107_786;
export const NEXT_HIGH_BRACKET_RATE = 0.4341;

export function dollarsToNextCliff(taxableIncome: number) {
  return Math.max(0, NEXT_HIGH_BRACKET_THRESHOLD - taxableIncome);
}

export function buildRefundTimeline(refundNow: number) {
  // Six-month synthetic history that always trends upward into the current value.
  const multipliers = [0.4, 0.55, 0.7, 0.82, 0.9, 1];
  const months = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];

  return months.map((label, index) => ({
    label,
    refund: Math.round(refundNow * multipliers[index]),
  }));
}

