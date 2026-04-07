/**
 * Mock profile for the Canadian tax strategy demo (Ontario).
 */

export const MOCK_USER = {
  name: "Alex Chen",
  province: "Ontario",
  taxYear: 2024,
  currency: "CAD",
} as const;

/** Estimated refund in cents for animation (divide by 100 for display) */
export const MOCK_ESTIMATED_REFUND_CENTS = 284700; // $2,847.00

/** Tax liability over the year (trending down as AI finds deductions) — keyed by month */
export const MOCK_LIABILITY_DATA = [
  { month: "Jan", liability: 12400, label: "Jan 2024" },
  { month: "Feb", liability: 11800, label: "Feb 2024" },
  { month: "Mar", liability: 11200, label: "Mar 2024" },
  { month: "Apr", liability: 10500, label: "Apr 2024" },
  { month: "May", liability: 9800, label: "May 2024" },
  { month: "Jun", liability: 9100, label: "Jun 2024" },
  { month: "Jul", liability: 8400, label: "Jul 2024" },
  { month: "Aug", liability: 7600, label: "Aug 2024" },
  { month: "Sep", liability: 6900, label: "Sep 2024" },
  { month: "Oct", liability: 6200, label: "Oct 2024" },
  { month: "Nov", liability: 5400, label: "Nov 2024" },
  { month: "Dec", liability: 4600, label: "Dec 2024" },
] as const;

/** Heartbeat / Nudge items — transactions AI flagged for tax savings */
export const MOCK_NUDGES = [
  {
    id: "n1",
    merchant: "Staples Trip",
    category: "Office supplies",
    saveCents: 1200,
    date: "2024-12-18",
    note: "Home office deduction",
  },
  {
    id: "n2",
    merchant: "Canadian Tire — tools",
    category: "Tools & equipment",
    saveCents: 3400,
    date: "2024-11-22",
    note: "Tradesperson deduction",
  },
  {
    id: "n3",
    merchant: "Transit — Presto",
    category: "Transit",
    saveCents: 890,
    date: "2024-12-01",
    note: "Public transit tax credit",
  },
  {
    id: "n4",
    merchant: "Sun Life — RRSP",
    category: "RRSP",
    saveCents: 42000,
    date: "2024-11-15",
    note: "RRSP contribution",
  },
  {
    id: "n5",
    merchant: "Charity — United Way",
    category: "Donation",
    saveCents: 2100,
    date: "2024-10-20",
    note: "Charitable tax credit",
  },
  {
    id: "n6",
    merchant: "Coursera — Python course",
    category: "Education",
    saveCents: 5600,
    date: "2024-09-05",
    note: "Lifelong learning credit",
  },
] as const;

export type NudgeItem = (typeof MOCK_NUDGES)[number];
