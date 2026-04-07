"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const ACCENT = "#00D084";
const NEUTRAL = "#32302F";
const GOLD = "#F4B000";

type TimelinePoint = {
  label: string;
  refund: number;
};

function formatRefund(amount: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface VitalSignProps {
  refund: number;
  timeline: TimelinePoint[];
  isFullHealth: boolean;
  showLevelUpBadge: boolean;
  hardThumpNonce: number;
}

export function VitalSign({
  refund,
  timeline,
  isFullHealth,
  showLevelUpBadge,
  hardThumpNonce,
}: VitalSignProps) {
  const [displayRefund, setDisplayRefund] = useState(0);
  const controls = useAnimation();
  const previous = useRef(0);

  // Smooth number animation
  useEffect(() => {
    const start = previous.current;
    const end = refund;
    const duration = 700;
    const startTime = performance.now();

    function tick(now: number) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - (1 - t) ** 3;
      const value = start + (end - start) * eased;
      setDisplayRefund(value);
      if (t < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    previous.current = refund;
  }, [refund]);

  // Heartbeat thump whenever refund increases
  useEffect(() => {
    if (refund <= previous.current) return;
    void controls.start({
      scale: [1, 1.05, 1],
      transition: { duration: 0.6, times: [0, 0.35, 1], ease: "easeOut" },
    });
  }, [refund, controls]);

  // Stronger thump when explicitly triggered by a nudge confirmation
  useEffect(() => {
    if (!hardThumpNonce) return;
    void controls.start({
      scale: [1, 1.1, 1],
      transition: { duration: 0.6, times: [0, 0.3, 1], ease: "easeOut" },
    });
  }, [hardThumpNonce, controls]);

  const strokeColor = isFullHealth ? GOLD : ACCENT;

  return (
    <section
      className="relative overflow-hidden rounded-3xl bg-white p-8 shadow-lg sm:p-10"
      aria-label="Estimated 2026 refund"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-3">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-[#32302F]/60">
            Estimated 2026 Refund
          </p>
          <motion.div
            animate={controls}
            className="inline-flex items-baseline gap-3"
          >
            <span
              className="font-serif text-5xl font-semibold tabular-nums tracking-tight text-[#32302F] sm:text-6xl md:text-7xl"
              style={{
                textShadow: `0 0 40px ${ACCENT}33, 0 0 90px ${ACCENT}22`,
              }}
            >
              {formatRefund(displayRefund)}
            </span>
            {isFullHealth && (
              <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
                Plan optimized
              </span>
            )}
          </motion.div>
          {showLevelUpBadge && !isFullHealth && (
            <div className="inline-flex items-center gap-2 rounded-full bg-[#00D084]/10 px-3 py-1 text-xs font-medium text-[#00D084]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00D084]" />
              Bracket Optimized: You just saved an extra 6.5%
            </div>
          )}
        </div>

        <div className="mt-4 h-32 w-full max-w-md rounded-2xl bg-[#32302F]/3 px-3 py-2 lg:mt-0">
          <p className="px-1 pb-1 font-sans text-xs font-medium uppercase tracking-[0.18em] text-[#32302F]/65">
            Live estimate
          </p>
          <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline}>
                <defs>
                  <linearGradient id="ekg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={strokeColor} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: NEUTRAL,
                    fontSize: 10,
                    fontFamily: "var(--font-geist-sans)",
                  }}
                />
                <YAxis
                  hide
                  domain={["auto", "auto"]}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    borderRadius: 12,
                    border: `1px solid ${NEUTRAL}20`,
                    fontFamily: "var(--font-geist-sans)",
                    fontSize: 12,
                  }}
                  formatter={(value: number | undefined) =>
                    value != null ? [formatRefund(value), "Refund"] : ["—", "Refund"]
                  }
                  labelFormatter={(label) => label}
                />
                <Area
                  type="monotone"
                  dataKey="refund"
                  stroke={strokeColor}
                  strokeWidth={2}
                  fill="url(#ekg)"
                  dot={false}
                  activeDot={{ r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-40 blur-3xl"
        style={{
          background: `radial-gradient(circle at 0% 0%, ${strokeColor}33, transparent 60%),
            radial-gradient(circle at 100% 100%, ${ACCENT}26, transparent 65%)`,
        }}
      />
    </section>
  );
}

