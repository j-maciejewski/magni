"use client";

import { useTranslations } from "next-intl";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useFormat } from "@/hooks";

export interface ChartSeries {
  id: string;
  name: string;
  color: string;
  points: { date: Date; value: number }[];
}

interface ProgressChartProps {
  series: ChartSeries[];
  formatValue: (value: number) => string;
}

/** Overlaid lines on one time axis; each row is one moment, missing series are null */
export function ProgressChart({ series, formatValue }: ProgressChartProps) {
  const t = useTranslations("progress");
  const format = useFormat();
  const rows = new Map<number, Record<string, number>>();

  for (const s of series) {
    for (const point of s.points) {
      const t = point.date.getTime();
      rows.set(t, { ...rows.get(t), t, [s.id]: point.value });
    }
  }

  const data = [...rows.values()].sort((a, b) => a.t! - b.t!);

  return (
    <div className="h-64 w-full" role="img" aria-label={t("chart")}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--border)"
            strokeDasharray="2 4"
          />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(time: number) => format.shortDate(time)}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            minTickGap={32}
            padding={{ left: 12, right: 12 }}
          />
          <YAxis
            width={44}
            domain={["auto", "auto"]}
            tickFormatter={(value: number) => String(Math.round(value))}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ stroke: "var(--muted-foreground)", strokeWidth: 1 }}
            content={(props) => (
              <ChartTooltip
                {...props}
                series={series}
                formatValue={formatValue}
              />
            )}
          />
          {series.map((s) => (
            <Line
              key={s.id}
              dataKey={s.id}
              name={s.name}
              type="monotone"
              stroke={s.color}
              strokeWidth={2}
              connectNulls
              isAnimationActive={false}
              dot={{
                r: 4,
                fill: s.color,
                stroke: "var(--card)",
                strokeWidth: 2,
              }}
              activeDot={{
                r: 6,
                fill: s.color,
                stroke: "var(--card)",
                strokeWidth: 2,
              }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
  series,
  formatValue,
}: {
  active?: boolean;
  payload?: readonly { dataKey?: unknown; value?: unknown }[];
  label?: unknown;
  series: ChartSeries[];
  formatValue: (value: number) => string;
}) {
  const format = useFormat();

  if (!active || !payload?.length) return null;

  return (
    <div className="bg-popover text-popover-foreground flex flex-col gap-1.5 rounded-md border px-3 py-2 text-sm shadow-md">
      <span className="text-muted-foreground text-xs">
        {format.date(label as number)}
      </span>
      {series.map((s) => {
        const entry = payload.find((p) => p.dataKey === s.id);
        if (entry?.value == null) return null;

        return (
          <div key={s.id} className="flex items-center gap-2">
            <span
              className="h-0.5 w-3 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            <strong className="tabular-nums">
              {formatValue(Number(entry.value))}
            </strong>
            <span className="text-muted-foreground">{s.name}</span>
          </div>
        );
      })}
    </div>
  );
}
