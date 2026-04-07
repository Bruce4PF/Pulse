"use client";

import { useState } from "react";

import { estimateCCBMonthly, futureValue } from "@/lib/benefits";

const FHSA_ROOM = 8_000;
const HBP_MAX = 35_000; // RRSP Home Buyers' Plan max withdrawal per person

const DEFAULT_RETIREMENT_GROWTH_RATE = 0.04;

function formatCad(n: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

function formatCadMonthly(n: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

/** Minimum down payment in Canada: 5% on first $500k, 10% on amount above */
function minDownPayment(homePrice: number): number {
  if (homePrice <= 500_000) return homePrice * 0.05;
  return 500_000 * 0.05 + (homePrice - 500_000) * 0.1;
}

type LifeEvent = "none" | "buy_home" | "child" | "retirement";

interface FutureOutlookPanelProps {
  lifeEvent: LifeEvent;
  onLifeEventChange: (event: LifeEvent) => void;
  homePrice: number;
  onHomePriceChange: (value: number) => void;
  estimatedRefund: number;
  taxableIncome: number;
  rrspContribution: number;
  fhsaContribution: number;
  userName: string;
}

export function FutureOutlookPanel({
  lifeEvent,
  onLifeEventChange,
  homePrice,
  onHomePriceChange,
  estimatedRefund,
  taxableIncome,
  rrspContribution,
  fhsaContribution,
  userName,
}: FutureOutlookPanelProps) {
  const [childrenUnder6, setChildrenUnder6] = useState(1);
  const [children6To17, setChildren6To17] = useState(0);
  const [yearsUntilRetirement, setYearsUntilRetirement] = useState(25);

  const minDown = homePrice > 0 ? minDownPayment(homePrice) : 0;
  const fhsaForDownPayment = Math.min(FHSA_ROOM, fhsaContribution);
  const hbpEligible = Math.min(HBP_MAX, rrspContribution);
  const totalTaxAssisted = fhsaForDownPayment + hbpEligible;

  const totalChildren = childrenUnder6 + children6To17;
  const ccbMonthlyNow =
    totalChildren > 0
      ? estimateCCBMonthly(taxableIncome, childrenUnder6, children6To17)
      : 0;
  const extraContributionExample = 2000;
  const ccbMonthlyIfExtra =
    totalChildren > 0
      ? estimateCCBMonthly(
          taxableIncome - extraContributionExample,
          childrenUnder6,
          children6To17
        )
      : 0;
  const ccbGainPerMonth = Math.max(0, ccbMonthlyIfExtra - ccbMonthlyNow);

  const retirementFutureValue =
    yearsUntilRetirement > 0
      ? futureValue(
          rrspContribution,
          yearsUntilRetirement,
          DEFAULT_RETIREMENT_GROWTH_RATE
        )
      : rrspContribution;

  return (
    <section className="mt-6 rounded-2xl border border-[#32302F]/10 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg font-semibold text-[#32302F]">
            Future Outlook
          </h2>
          <p className="mt-1 font-sans text-sm text-[#32302F]/70">
            Set what&apos;s ahead so the demo can prioritize RRSP vs FHSA and
            surface the right nudges.
          </p>
        </div>
        <select
          value={lifeEvent}
          onChange={(e) => onLifeEventChange(e.target.value as LifeEvent)}
          className="h-9 rounded-full border border-[#32302F]/20 bg-white px-3 text-xs font-sans text-[#32302F] shadow-sm"
          aria-label="Select life event"
        >
          <option value="none">No specific event</option>
          <option value="buy_home">Buying a Home</option>
          <option value="child">Having a Child</option>
          <option value="retirement">Retirement Planning</option>
        </select>
      </div>

      {lifeEvent === "none" && (
        <p className="mt-4 font-sans text-sm text-[#32302F]/65">
          Select an event above to see how it affects your taxes and get a
          plain-language explanation.
        </p>
      )}

      {lifeEvent === "buy_home" && (
        <div className="mt-6 space-y-6">
          <div>
            <label
              htmlFor="home-price"
              className="block font-sans text-sm font-medium text-[#32302F]"
            >
              What if I bought a first home for...
            </label>
            <div className="mt-2 flex items-center gap-2">
              <span className="font-sans text-[#32302F]/60">$</span>
              <input
                id="home-price"
                type="number"
                min={0}
                step={10000}
                value={homePrice || ""}
                onChange={(e) => {
                  const v = e.target.value;
                  onHomePriceChange(v === "" ? 0 : Math.max(0, Number(v)));
                }}
                placeholder="e.g. 500000"
                className="w-36 rounded-lg border border-[#32302F]/20 bg-white px-3 py-2 font-sans text-sm tabular-nums text-[#32302F] placeholder:text-[#32302F]/40"
              />
            </div>
          </div>

          {homePrice > 0 && (
            <>
              <div className="rounded-xl bg-[#32302F]/[0.04] p-4">
                <p className="font-sans text-xs font-semibold uppercase tracking-wider text-[#32302F]/70">
                  How this affects your taxes
                </p>
                <ul className="mt-2 space-y-1 font-sans text-sm text-[#32302F]/85">
                  <li>
                    • Minimum down payment for this price:{" "}
                    <strong>{formatCad(minDown)}</strong>
                  </li>
                  <li>
                    • You can use up to <strong>{formatCad(fhsaForDownPayment)}</strong> from
                    FHSA (tax-free out) and up to{" "}
                    <strong>{formatCad(hbpEligible)}</strong> from RRSP via the
                    Home Buyers&apos; Plan (repay over 15 years).
                  </li>
                  <li>
                    • Your <strong>estimated 2026 refund</strong> with your
                    current contributions:{" "}
                    <strong className="text-[#00D084]">
                      {formatCad(estimatedRefund)}
                    </strong>
                  </li>
                  {totalTaxAssisted > 0 && (
                    <li>
                      • That refund is partly from the tax you&apos;re saving by
                      putting {formatCad(totalTaxAssisted)} into FHSA/RRSP—money
                      you can later use toward this down payment.
                    </li>
                  )}
                </ul>
              </div>

              <div className="rounded-xl border border-[#00D084]/20 bg-[#00D084]/05 p-4">
                <p className="font-sans text-xs font-semibold uppercase tracking-wider text-[#32302F]/80">
                  In plain English
                </p>
                <p className="mt-2 font-sans text-sm leading-relaxed text-[#32302F]/90">
                  Think of your income like a bucket the government taxes. When
                  you put money into an FHSA or RRSP, you&apos;re allowed to take
                  that amount out of the bucket before the government measures it—so
                  you&apos;re taxed on less, which means a bigger refund. When
                  you&apos;re ready to buy your first home, you can pull that FHSA
                  money back out tax-free, and use up to $35,000 from your RRSP
                  (you repay it over 15 years). So saving in these accounts now
                  does two things: it lowers your tax this year and builds your
                  down payment. The slider below controls how much you&apos;re
                  &quot;moving&quot; into those accounts; the number at the top
                  is your estimated refund for 2026.
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {lifeEvent === "child" && (
        <div className="mt-6 space-y-6">
          <div>
            <label
              htmlFor="children-under-6"
              className="block font-sans text-sm font-medium text-[#32302F]"
            >
              How many children do you have (or expect)?
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="font-sans text-[#32302F]/60">Under 6:</span>
                <input
                  id="children-under-6"
                  type="number"
                  min={0}
                  max={10}
                  value={childrenUnder6}
                  onChange={(e) =>
                    setChildrenUnder6(
                      Math.min(10, Math.max(0, Number(e.target.value) || 0))
                    )
                  }
                  className="w-16 rounded-lg border border-[#32302F]/20 bg-white px-3 py-2 font-sans text-sm tabular-nums text-[#32302F]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-sans text-[#32302F]/60">Ages 6–17:</span>
                <input
                  id="children-6-17"
                  type="number"
                  min={0}
                  max={10}
                  value={children6To17}
                  onChange={(e) =>
                    setChildren6To17(
                      Math.min(10, Math.max(0, Number(e.target.value) || 0))
                    )
                  }
                  className="w-16 rounded-lg border border-[#32302F]/20 bg-white px-3 py-2 font-sans text-sm tabular-nums text-[#32302F]"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#32302F]/[0.04] p-4">
            <p className="font-sans text-xs font-semibold uppercase tracking-wider text-[#32302F]/70">
              How this affects your taxes
            </p>
            <ul className="mt-2 space-y-1 font-sans text-sm text-[#32302F]/85">
              <li>
                • Your <strong>estimated 2026 refund</strong> right now:{" "}
                <strong className="text-[#00D084]">
                  {formatCad(estimatedRefund)}
                </strong>
              </li>
              <li>
                • The Canada Child Benefit (CCB) is based on your family&apos;s
                &quot;net income.&quot; The lower that number, the more CCB you
                get each month—and it&apos;s tax-free.
              </li>
              {totalChildren > 0 && (
                <>
                  <li>
                    • With your current net income of{" "}
                    <strong>{formatCad(taxableIncome)}</strong>, your estimated
                    monthly CCB is about{" "}
                    <strong className="text-[#00D084]">
                      {formatCadMonthly(ccbMonthlyNow)}
                    </strong>
                    .
                  </li>
                  {ccbGainPerMonth > 0 && (
                    <li>
                      • If you contributed an extra{" "}
                      {formatCad(extraContributionExample)} to RRSP, your net
                      income would drop and your CCB could go up by about{" "}
                      <strong>{formatCadMonthly(ccbGainPerMonth)}</strong> per month.
                    </li>
                  )}
                </>
              )}
              <li>
                • Contributing to RRSP or FHSA lowers your net income, so it can
                both increase your refund and increase your monthly CCB.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#00D084]/20 bg-[#00D084]/05 p-4">
            <p className="font-sans text-xs font-semibold uppercase tracking-wider text-[#32302F]/80">
              In plain English
            </p>
            <p className="mt-2 font-sans text-sm leading-relaxed text-[#32302F]/90">
              The government sends families a monthly Canada Child Benefit
              (CCB)—no tax on it. The catch: the amount shrinks as your
              family&apos;s income goes up. So if you lower your taxable income
              by putting money into an RRSP or FHSA, you pay less tax (bigger
              refund) and the government sees a lower income, so your CCB can go
              up. It&apos;s like getting a bonus for saving. The slider below
              shows how much you could put away; the refund at the top is what
              you&apos;d get back for 2026, and a lower net income could mean more
              CCB in the years you have a child.
            </p>
          </div>
        </div>
      )}

      {lifeEvent === "retirement" && (
        <div className="mt-6 space-y-6">
          <div>
            <label
              htmlFor="years-until-retirement"
              className="block font-sans text-sm font-medium text-[#32302F]"
            >
              Years until you expect to retire
            </label>
            <div className="mt-2 flex items-center gap-2">
              <input
                id="years-until-retirement"
                type="number"
                min={1}
                max={50}
                value={yearsUntilRetirement}
                onChange={(e) =>
                  setYearsUntilRetirement(
                    Math.min(50, Math.max(1, Number(e.target.value) || 1))
                  )
                }
                className="w-20 rounded-lg border border-[#32302F]/20 bg-white px-3 py-2 font-sans text-sm tabular-nums text-[#32302F]"
              />
              <span className="font-sans text-sm text-[#32302F]/60">years</span>
            </div>
          </div>

          <div className="rounded-xl bg-[#32302F]/[0.04] p-4">
            <p className="font-sans text-xs font-semibold uppercase tracking-wider text-[#32302F]/70">
              How this affects your taxes
            </p>
            <ul className="mt-2 space-y-1 font-sans text-sm text-[#32302F]/85">
              <li>
                • Your <strong>estimated 2026 refund</strong> with your current
                contributions:{" "}
                <strong className="text-[#00D084]">
                  {formatCad(estimatedRefund)}
                </strong>
              </li>
              <li>
                • You&apos;re putting <strong>{formatCad(rrspContribution)}</strong> into
                your RRSP this year. At {(DEFAULT_RETIREMENT_GROWTH_RATE * 100).toFixed(0)}% growth
                over {yearsUntilRetirement} years, that could grow to about{" "}
                <strong className="text-[#00D084]">
                  {formatCad(Math.round(retirementFutureValue))}
                </strong>{" "}
                by retirement—you&apos;ll pay tax when you withdraw, often at a
                lower rate than today.
              </li>
              <li>
                • Every dollar you put in an RRSP today reduces the income
                you&apos;re taxed on this year—so you get a refund now and the
                money grows tax-sheltered until you retire.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#00D084]/20 bg-[#00D084]/05 p-4">
            <p className="font-sans text-xs font-semibold uppercase tracking-wider text-[#32302F]/80">
              In plain English
            </p>
            <p className="mt-2 font-sans text-sm leading-relaxed text-[#32302F]/90">
              An RRSP is a &quot;tax deferral&quot; account: you don&apos;t pay
              tax on the money you put in this year—you get a refund instead—and
              the money grows inside the account. When you retire and take it
              out, you pay tax then. Because many people earn less in retirement,
              that tax is often lower than what you&apos;d pay today. So the
              slider below is really asking: how much do you want to shift from
              &quot;taxed now&quot; to &quot;taxed later, possibly at a lower
              rate&quot;? The number at the top is your estimated 2026 refund;
              the more you contribute, the bigger that refund and the more you
              have growing for retirement.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
