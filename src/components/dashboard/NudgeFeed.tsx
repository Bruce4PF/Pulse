"use client";

import { Card, CardContent } from "@/components/ui/card";

interface NudgeFeedProps {
  staplesConfirmed: boolean;
  onConfirmStaples: () => void;
  bracketOptimized: boolean;
  onOptimizeBracket: () => void;
  lifeEvent: "none" | "buy_home" | "child" | "retirement";
}

export function NudgeFeed({
  staplesConfirmed,
  onConfirmStaples,
  bracketOptimized,
  onOptimizeBracket,
  lifeEvent,
}: NudgeFeedProps) {
  const isHighRisk = true; // treat income spike re-allocation as higher scrutiny

  return (
    <section
      className="rounded-2xl border border-[#32302F]/10 bg-white p-6 shadow-sm"
      aria-label="Agentic tax nudges"
    >
      <h2 className="font-serif text-xl font-semibold text-[#32302F]">
        The Nudge Feed
      </h2>
      <p className="mt-1 font-sans text-sm text-[#32302F]/70">
        Agent suggestions that directly move your refund.
      </p>

      <div className="mt-6 space-y-4">
        {/* Card 1 */}
        <Card className="border-[#32302F]/10 bg-white">
          <CardContent className="flex flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-sans text-sm font-semibold text-[#32302F]">
                  Staples (Office Supplies) – $120
                </p>
                <p className="mt-1 font-sans text-sm text-[#32302F]/70">
                  We detected recurring office spend. Confirm this as a business
                  expense to unlock an immediate credit.
                </p>
              </div>
              <span className="rounded-full bg-[#00D084]/10 px-2 py-0.5 text-xs font-medium text-[#00D084]">
                +$35
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#32302F]/55">
              <span className="inline-flex items-center gap-2">
                <span>AI confidence: High</span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                  Risk: Low
                </span>
              </span>
              <button
                type="button"
                onClick={onConfirmStaples}
                disabled={staplesConfirmed}
                className="rounded-full bg-[#32302F] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-black disabled:cursor-default disabled:bg-[#32302F]/35"
              >
                {staplesConfirmed ? "Confirmed" : "Confirm as Business Expense"}
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Card 2 */}
        <Card className="border-[#32302F]/10 bg-white">
          <CardContent className="flex flex-col gap-3 p-4">
            <p className="font-sans text-sm font-semibold text-[#32302F]">
              Income Spike Detected
            </p>
            <p className="font-sans text-sm text-[#32302F]/70">
              You earned{" "}
              <span className="font-semibold text-[#32302F]">$2,000 extra</span>{" "}
              this month. Shift{" "}
              <span className="font-semibold text-[#32302F]">$400 to your FHSA</span>{" "}
              to stay in the 29% bracket and keep your marginal rate in check.
            </p>
            <div className="flex items-center justify-between text-xs text-[#32302F]/55">
              <span className="inline-flex items-center gap-2">
                <span>Impact: Protects your current tax bracket</span>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                  Risk: High
                </span>
              </span>
              <button
                type="button"
                onClick={onOptimizeBracket}
                disabled={bracketOptimized}
                className="rounded-full border border-[#32302F]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#32302F] shadow-sm transition hover:border-[#32302F]/40 hover:bg-[#32302F]/3 disabled:cursor-default disabled:opacity-60"
              >
                {bracketOptimized ? "FHSA Transfer Scheduled" : "Shift $400 to FHSA"}
              </button>
            </div>
            {isHighRisk && (
              <div className="mt-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                <p className="font-semibold">AI Insight · Audit Consideration</p>
                <p className="mt-1">
                  This deduction is valid under CRA Section 8(1)(i) but often
                  requires proof of primary use. Ensure you have receipts ready.
                </p>
                <p className="mt-1 font-medium">
                  Human decision: you&apos;re choosing your audit risk appetite.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Life-event specific nudge */}
        {lifeEvent === "child" && (
          <Card className="border-[#32302F]/10 bg-white">
            <CardContent className="flex flex-col gap-3 p-4">
              <p className="font-sans text-sm font-semibold text-[#32302F]">
                Planning for a Child
              </p>
              <p className="font-sans text-sm text-[#32302F]/70">
                Lower net income can increase your monthly{" "}
                <span className="font-semibold">Canada Child Benefit (CCB)</span>.
                Strategic RRSP and FHSA contributions today can boost future
                CCB payments.
              </p>
              <p className="text-[11px] font-sans text-[#32302F]/60">
                The AI runs the math. You decide how aggressively to trade
                current cash flow for future family benefits.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  );
}

