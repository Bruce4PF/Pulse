"use client";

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

const data = [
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
];

function formatLiability(value: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function PulseLine() {
  return (
    <section
      className="rounded-2xl border border-[#32302F]/10 bg-white p-6 shadow-sm"
      aria-label="Tax liability trend"
    >
      <h2 className="font-serif text-xl font-semibold text-[#32302F]">
        Liability trend
      </h2>
      <p className="mt-1 font-sans text-sm text-[#32302F]/70">
        Tax liability trending down as we find deductions
      </p>
      <div className="mt-6 h-64 min-h-64 w-full">
        <ResponsiveContainer width="100%" height={256} minHeight={256}>
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient
                id="pulseGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={ACCENT} stopOpacity={0.35} />
                <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="month"
              axisLine={{ stroke: NEUTRAL, strokeOpacity: 0.2 }}
              tick={{ fill: NEUTRAL, fontSize: 12, fontFamily: "var(--font-geist-sans)" }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatLiability}
              axisLine={false}
              tickLine={false}
              tick={{ fill: NEUTRAL, fontSize: 11, fontFamily: "var(--font-geist-sans)" }}
              width={52}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: `1px solid ${NEUTRAL}20`,
                borderRadius: "12px",
                fontFamily: "var(--font-geist-sans)",
              }}
              labelStyle={{ color: NEUTRAL, fontWeight: 600 }}
              formatter={(value: number | undefined) =>
                value != null ? [formatLiability(value), "Liability"] : ["—", "Liability"]}
              labelFormatter={(label) => label}
            />
            <Area
              type="monotone"
              dataKey="liability"
              stroke={ACCENT}
              strokeWidth={2.5}
              fill="url(#pulseGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
