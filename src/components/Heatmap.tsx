import * as React from "react";
import { useTable } from "tinybase/ui-react";
import { Card, CardContent } from "@/components/ui/card";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

// Monday-first ordering. Change to [0..6] for Sunday-first later.
const WEEKDAYS_ORDER = [1, 2, 3, 4, 5, 6, 0];
const WEEKDAY_LABELS: Record<number, string> = {
  0: "Sun",
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};

type Metric = "energy" | "focus";

type Cell = { sum: number; count: number };

export function Heatmap() {
  const [metric, setMetric] = React.useState<Metric>("energy");
  const allCheckins = useTable("checkins");

  // Bucket all check-ins into a 7×24 grid keyed `${weekday}-${hour}`.
  // Recomputes when either the table or the selected metric changes.
  const { grid, total, peakKey } = React.useMemo(() => {
    const cells: Record<string, Cell> = {};
    let n = 0;
    let peak: { key: string; avg: number } | null = null;

    for (const row of Object.values(allCheckins)) {
      if (!row?.timestamp) continue;
      const d = new Date(row.timestamp as number);
      const key = `${d.getDay()}-${d.getHours()}`;
      const v = row[metric] as number;
      if (typeof v !== "number") continue;
      if (!cells[key]) cells[key] = { sum: 0, count: 0 };
      cells[key].sum += v;
      cells[key].count += 1;
      n += 1;
    }

    // Pick a peak among cells with at least 2 readings, to avoid n=1 noise
    for (const [key, cell] of Object.entries(cells)) {
      if (cell.count < 2) continue;
      const avg = cell.sum / cell.count;
      if (!peak || avg > peak.avg) peak = { key, avg };
    }

    return { grid: cells, total: n, peakKey: peak?.key ?? null };
  }, [allCheckins, metric]);

  return (
    <Card className="bg-card/70 backdrop-blur border-border/70">
      <CardContent className="p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Chronotype
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-tight mt-1">
              When you're at your best
            </h2>
          </div>
          <MetricToggle value={metric} onChange={setMetric} />
        </div>

        {total < 14 && (
          <p className="text-xs text-muted-foreground italic">
            Patterns get trustworthy after ~2 weeks. You have {total} check-in
            {total === 1 ? "" : "s"} so far.
          </p>
        )}

        <div className="-mx-5 sm:-mx-6 px-5 sm:px-6 overflow-x-auto">
          <div className="min-w-[520px]">
            {/* Hour labels (every 3 hours) */}
            <div className="flex pl-10">
              {HOURS.map((h) => (
                <div
                  key={h}
                  className="flex-1 min-w-[18px] text-center text-[9px] tabular-nums text-muted-foreground/60"
                >
                  {h % 3 === 0 ? formatHourShort(h) : ""}
                </div>
              ))}
            </div>

            {/* Grid */}
            <div className="space-y-[3px] mt-2">
              {WEEKDAYS_ORDER.map((wd) => (
                <div key={wd} className="flex items-center">
                  <div className="w-10 text-[10px] uppercase tracking-widest text-muted-foreground pr-2 text-right shrink-0">
                    {WEEKDAY_LABELS[wd]}
                  </div>
                  {HOURS.map((hr) => {
                    const key = `${wd}-${hr}`;
                    return (
                      <HeatCell
                        key={hr}
                        cell={grid[key]}
                        weekday={WEEKDAY_LABELS[wd]}
                        hour={hr}
                        metric={metric}
                        isPeak={key === peakKey}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <Legend />
      </CardContent>
    </Card>
  );
}

function HeatCell({
  cell,
  weekday,
  hour,
  metric,
  isPeak,
}: {
  cell?: Cell;
  weekday: string;
  hour: number;
  metric: Metric;
  isPeak: boolean;
}) {
  const avg = cell ? cell.sum / cell.count : null;
  const count = cell?.count ?? 0;
  const lowConfidence = count > 0 && count < 2;

  // Map 1..10 to 0.15..1.0 opacity on the accent color
  const opacity = avg !== null ? 0.15 + ((avg - 1) / 9) * 0.85 : 0;

  const hourLabel = formatHour(hour);
  const tooltip = cell
    ? `${weekday} ${hourLabel} · avg ${metric} ${avg!.toFixed(1)} · n=${count}`
    : `${weekday} ${hourLabel} · no data`;

  return (
    <div
      title={tooltip}
      className={`flex-1 min-w-[18px] h-6 rounded-[3px] ${
        isPeak ? "ring-1 ring-foreground/40 ring-offset-1 ring-offset-card" : ""
      }`}
      style={{
        backgroundColor:
          avg !== null
            ? `hsl(var(--accent) / ${opacity})`
            : "hsl(var(--secondary))",
        opacity: lowConfidence ? 0.55 : 1,
      }}
    />
  );
}

function MetricToggle({
  value,
  onChange,
}: {
  value: Metric;
  onChange: (v: Metric) => void;
}) {
  return (
    <div className="inline-flex rounded-full border border-border bg-card p-0.5">
      {(["energy", "focus"] as const).map((m) => (
        <button
          key={m}
          onClick={() => onChange(m)}
          className={`px-3 py-1 rounded-full uppercase tracking-widest text-[10px] transition-colors ${
            value === m
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {m}
        </button>
      ))}
    </div>
  );
}

function Legend() {
  return (
    <div className="flex items-center justify-between gap-4 flex-wrap text-[10px] uppercase tracking-widest text-muted-foreground">
      <div className="flex items-center gap-2">
        <span>Low</span>
        <div className="flex">
          {[0.15, 0.35, 0.55, 0.75, 1].map((o, i, arr) => (
            <div
              key={o}
              className={`h-3 w-5 ${i === 0 ? "rounded-l-sm" : ""} ${
                i === arr.length - 1 ? "rounded-r-sm" : ""
              }`}
              style={{ backgroundColor: `hsl(var(--accent) / ${o})` }}
            />
          ))}
        </div>
        <span>Peak</span>
      </div>
      <p className="italic normal-case tracking-normal text-muted-foreground/60">
        Faded cells have only one reading
      </p>
    </div>
  );
}

function formatHour(h: number) {
  if (h === 0) return "12am";
  if (h < 12) return `${h}am`;
  if (h === 12) return "12pm";
  return `${h - 12}pm`;
}

function formatHourShort(h: number) {
  if (h === 0) return "12a";
  if (h < 12) return `${h}a`;
  if (h === 12) return "12p";
  return `${h - 12}p`;
}
