 "use client";

import { useEffect, useMemo, useState } from "react";

import { FutureOutlookPanel } from "@/components/dashboard/FutureOutlookPanel";
import { NudgeFeed } from "@/components/dashboard/NudgeFeed";
import { VitalSign } from "@/components/dashboard/VitalSign";
import {
  BASE_INCOME,
  FHSA_ROOM,
  NEXT_HIGH_BRACKET_RATE,
  NEXT_HIGH_BRACKET_THRESHOLD,
  RRSP_LIMIT_2026,
  RRSP_MAX_FOR_SLIDER,
  RRSP_ROOM,
  TFSA_LIMIT_2026,
  buildRefundTimeline,
  calculateRefund,
  dollarsToNextCliff,
} from "@/lib/taxEngine";
import { MOCK_USER } from "@/data/mock";

type LifeEvent = "none" | "buy_home" | "child" | "retirement";

export default function Home() {
  const [sliderValue, setSliderValue] = useState(0);
  const [fhsaFromSpike, setFhsaFromSpike] = useState(0);
  const [staplesConfirmed, setStaplesConfirmed] = useState(false);
  const [bracketOptimized, setBracketOptimized] = useState(false);
  const [lifeEvent, setLifeEvent] = useState<LifeEvent>("none");
  const [rrspLimitOverride, setRrspLimitOverride] =
    useState<number>(RRSP_LIMIT_2026);
  const [hardThumpNonce, setHardThumpNonce] = useState(0);
  const [homePrice, setHomePrice] = useState(0);

  const extraManualBoostCents = staplesConfirmed ? 3_500 : 0; // +$35

  const rrspLimitEffective = Math.max(0, rrspLimitOverride);
  const fhsaRoomRemaining = Math.max(0, FHSA_ROOM - fhsaFromSpike);

  const sliderMax = useMemo(() => {
    // Slider represents "total sheltered contribution". For buying a home,
    // we prioritize FHSA first, then RRSP (capped by manual RRSP limit).
    if (lifeEvent === "buy_home") {
      return Math.min(
        RRSP_MAX_FOR_SLIDER,
        rrspLimitEffective + fhsaRoomRemaining,
      );
    }

    // Otherwise the slider routes to RRSP only (so cap by manual RRSP limit).
    return Math.min(RRSP_MAX_FOR_SLIDER, rrspLimitEffective);
  }, [lifeEvent, rrspLimitEffective, fhsaRoomRemaining]);

  // If the user lowers RRSP limit (or changes event), clamp the slider so it can't exceed reality.
  useEffect(() => {
    setSliderValue((current) => Math.min(current, sliderMax));
  }, [sliderMax]);

  // Allocate slider between RRSP / FHSA depending on life event
  const { rrspContribution, fhsaContribution } = useMemo(() => {
    const total = sliderValue;
    let fhsaFromSlider = 0;
    let rrspFromSlider = total;

    if (lifeEvent === "buy_home") {
      const fhsaCapacity = Math.max(0, FHSA_ROOM - fhsaFromSpike);
      fhsaFromSlider = Math.min(total, fhsaCapacity);
      rrspFromSlider = total - fhsaFromSlider;
    }

    return {
      rrspContribution: Math.min(rrspFromSlider, rrspLimitEffective),
      fhsaContribution: fhsaFromSlider + fhsaFromSpike,
    };
  }, [sliderValue, lifeEvent, fhsaFromSpike, rrspLimitEffective]);

  const refund = useMemo(
    () =>
      calculateRefund({
        income: BASE_INCOME,
        rrspContribution,
        fhsaContribution,
        extraManualBoostCents,
        rrspLimit: rrspLimitEffective,
      }),
    [rrspContribution, fhsaContribution, extraManualBoostCents, rrspLimitEffective],
  );

  const timeline = useMemo(() => buildRefundTimeline(refund), [refund]);

  const taxableIncome = BASE_INCOME - rrspContribution - fhsaContribution;
  const wasIn29Band = BASE_INCOME >= 58_524 && BASE_INCOME <= 94_907;
  const nowBelowBand = taxableIncome < 58_524;
  const showLevelUpBadge = wasIn29Band && nowBelowBand;

  const isFullHealth =
    showLevelUpBadge &&
    staplesConfirmed &&
    rrspContribution >= 8_000 &&
    fhsaContribution >= 400;

  const dollarsToCliff = dollarsToNextCliff(taxableIncome);
  const cliffProgress = Math.min(
    1,
    Math.max(0, taxableIncome / NEXT_HIGH_BRACKET_THRESHOLD),
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      {/* CRA source-of-truth status */}
      <div className="border-b border-[#32302F]/10 bg-[#F9FAFB]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-2 text-xs text-[#32302F]/75 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#32302F]">
              Demo · Model estimate (not CRA data)
            </span>
            <span>Last NOA Sync: Oct 2025</span>
            <span className="hidden sm:inline">·</span>
            <span>
              2026 Limits — TFSA ${TFSA_LIMIT_2026.toLocaleString("en-CA")},{" "}
              RRSP ${RRSP_LIMIT_2026.toLocaleString("en-CA")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span>Manual RRSP limit override</span>
            <input
              type="number"
              min={0}
              value={rrspLimitOverride}
              onChange={(e) =>
                setRrspLimitOverride(
                  Number.isNaN(Number(e.target.value))
                    ? RRSP_LIMIT_2026
                    : Number(e.target.value),
                )
              }
              className="h-7 w-24 rounded-md border border-[#32302F]/20 bg-white px-2 text-right text-[11px] font-mono text-[#32302F] shadow-sm"
            />
          </div>
        </div>
      </div>

      <header className="border-b border-[#32302F]/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#32302F]">
              Pulse
            </h1>
            <p className="mt-0.5 font-sans text-xs text-[#32302F]/60">
              Canadian tax strategy demo — not affiliated with any broker or bank
            </p>
            <div className="mt-1 flex items-center gap-3 text-[11px] font-sans text-[#32302F]/70">
              <span>
                {MOCK_USER.name} · {MOCK_USER.province} · 2026
              </span>
              <span>•</span>
              <span>
                Income ${BASE_INCOME.toLocaleString("en-CA")} · Marginal cliff at $
                {NEXT_HIGH_BRACKET_THRESHOLD.toLocaleString("en-CA")}
              </span>
            </div>
          </div>
          <div className="hidden text-right text-[11px] font-sans text-[#32302F]/70 sm:block">
            <p>RRSP room (est.): ${RRSP_ROOM.toLocaleString("en-CA")}</p>
            <p>FHSA room: ${FHSA_ROOM.toLocaleString("en-CA")}</p>
          </div>
        </div>
        {/* Marginal tax bracket progress */}
        <div className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
          <div className="flex items-center justify-between text-[11px] font-sans text-[#32302F]/70">
            <span>Marginal Tax Bracket Progress</span>
            <span>
              ${dollarsToCliff.toLocaleString("en-CA")} until{" "}
              {(NEXT_HIGH_BRACKET_RATE * 100).toFixed(2)}% bracket
            </span>
          </div>
          <div className="mt-1 h-2 w-full rounded-full bg-[#32302F]/10">
            <div
              className="h-2 rounded-full bg-[#00D084]"
              style={{ width: `${cliffProgress * 100}%` }}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <VitalSign
              refund={refund}
              timeline={timeline}
              isFullHealth={isFullHealth}
              showLevelUpBadge={showLevelUpBadge}
              hardThumpNonce={hardThumpNonce}
            />

            <FutureOutlookPanel
              lifeEvent={lifeEvent}
              onLifeEventChange={setLifeEvent}
              homePrice={homePrice}
              onHomePriceChange={setHomePrice}
              estimatedRefund={refund}
              taxableIncome={taxableIncome}
              rrspContribution={rrspContribution}
              fhsaContribution={fhsaContribution}
              userName={MOCK_USER.name}
            />

            {/* What-If Rhythm Slider */}
            <section className="mt-4 rounded-2xl border border-[#32302F]/10 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#32302F]">
                    What-If Rhythm
                  </h2>
                  <p className="mt-1 font-sans text-sm text-[#32302F]/70">
                    Slide your total tax-sheltered contribution. The demo routes it
                    between RRSP and FHSA based on your life event.
                  </p>
                </div>
                <div className="relative flex flex-col items-end gap-2 text-right text-xs font-sans text-[#32302F]/70">
                  <button
                    type="button"
                    className="group relative inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#32302F]/15 bg-white text-[11px] font-semibold text-[#32302F]/70 shadow-sm transition hover:border-[#32302F]/30 hover:bg-[#32302F]/3"
                    aria-label="How the What-If Rhythm slider affects your taxes"
                  >
                    i
                    <div className="pointer-events-none absolute right-0 top-7 z-20 hidden w-72 rounded-2xl border border-[#32302F]/10 bg-white p-3 text-left text-[11px] text-[#32302F] shadow-xl group-hover:block">
                      <p className="font-semibold text-[11px] text-[#32302F]">
                        How this slider works for you
                      </p>
                      <p className="mt-1 leading-relaxed text-[#32302F]/80">
                        The slider sets how much of your income to move into RRSP
                        and FHSA. As you slide right, your taxable income drops,
                        which can lower your marginal tax rate and increase your
                        refund.
                      </p>
                      <p className="mt-1 leading-relaxed text-[#32302F]/80">
                        For this profile, every extra dollar in this bar is run
                        through the 2026 federal + Ontario brackets in real time.
                        You see the impact instantly in the refund estimate and
                        your bracket progress—no tax formulas required.
                      </p>
                    </div>
                  </button>
                  <div>
                    <p>
                      RRSP room: ${RRSP_ROOM.toLocaleString("en-CA")} (limit $
                      {rrspLimitOverride.toLocaleString("en-CA")})
                    </p>
                    <p>FHSA room: ${FHSA_ROOM.toLocaleString("en-CA")}</p>
                  </div>
                </div>
              </div>
              <div className="mt-5 space-y-2">
                <input
                  type="range"
                  min={0}
                  max={sliderMax}
                  step={100}
                  value={sliderValue}
                  onChange={(e) =>
                    setSliderValue(Number.parseInt(e.target.value, 10) || 0)
                  }
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#32302F]/10 accent-[#00D084]"
                />
                <div className="flex items-center justify-between text-xs font-sans text-[#32302F]/65">
                  <span>$0</span>
                  <span className="font-semibold text-[#32302F]">
                    ${sliderValue.toLocaleString("en-CA")}
                  </span>
                  <span>${sliderMax.toLocaleString("en-CA")}</span>
                </div>
                <p className="text-[11px] font-sans text-[#32302F]/60">
                  No save button. Every nudge and slider move flows straight into
                  your tax math.
                </p>
              </div>
            </section>
          </div>

          <div className="lg:col-span-2">
            <NudgeFeed
              staplesConfirmed={staplesConfirmed}
              onConfirmStaples={() => {
                if (!staplesConfirmed) {
                  setStaplesConfirmed(true);
                  setHardThumpNonce((n) => n + 1);
                }
              }}
              bracketOptimized={bracketOptimized}
              onOptimizeBracket={() => {
                if (!bracketOptimized) {
                  setBracketOptimized(true);
                  setHardThumpNonce((n) => n + 1);
                  setFhsaFromSpike((current) =>
                    Math.min(current + 400, FHSA_ROOM),
                  );
                }
              }}
              lifeEvent={lifeEvent}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

