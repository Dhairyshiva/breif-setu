import { useState, useId } from "react";
import { DashboardCard } from "@/components/shared/Workspace";
import { EmptyState } from "@/components/shared/StatusState";
type Submission = { submittedAt?: string; status: string; score?: number };

const date = (ts: number) => new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric" });
export function Performance({ rows, now }: { rows: Submission[]; now: Date }) {
  const [days, setDays] = useState(7);
  const id = useId();
  const [selection, select] = useState<number | null>(null);
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days + 1);
  const period = rows.filter(
    (s) => s.submittedAt && Date.parse(s.submittedAt) >= +start && Date.parse(s.submittedAt) <= +now,
  );
  const decisions = period.filter((s) => ["passed", "not_passed"].includes(s.status));
  const daily = new Map<number, number[]>();
  let total = 0,
    count = 0;
  for (const row of period) {
    if (typeof row.score !== "number" || !Number.isFinite(row.score)) continue;
    const day = new Date(row.submittedAt!).setHours(0, 0, 0, 0);
    if (!daily.has(day)) daily.set(day, []);
    daily.get(day)!.push(row.score);
    total += row.score;
    count++;
  }
  const points = Array.from(daily, ([day, scores]) => ({
    day,
    samples: scores.length,
    avg: scores.reduce((a, b) => a + b, 0) / scores.length,
  })).sort((a, b) => a.day - b.day);

  // Plot only the observed interval. A single day is placed at its position in the selected period.
  const from = points.length > 1 ? points[0].day : +start;
  const to = points.length > 1 ? points[points.length - 1].day : new Date(now).setHours(0, 0, 0, 0);
  const x = (day: number) => 4 + (92 * (day - from)) / (to - from);
  const span = Math.round((to - from) / 86400000);
  const divisions = Math.min(4, span);
  const ticks = Array.from({ length: divisions + 1 }, (_, i) => {
    const tick = new Date(from);
    return tick.setDate(tick.getDate() + Math.round((span * i) / divisions));
  });
  const active = points.find((p) => p.day === selection);
  function inspect(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const pos = ((event.clientX - box.left) / box.width) * 100;
    const nearest = points.reduce((best, p) =>
      Math.abs(x(p.day) - pos) < Math.abs(x(best.day) - pos) ? p : best,
    );
    select(nearest.day);
  }
  function move(event: React.KeyboardEvent<HTMLDivElement>) {
    const i = points.findIndex((p) => p.day === selection);
    const last = points.length - 1;
    const indices: Record<string, number> = {
      Home: 0,
      End: last,
      ArrowLeft: i - 1,
      ArrowDown: i - 1,
      ArrowRight: i + 1,
      ArrowUp: i + 1,
    };
    if (event.key === "Escape") {
      select(null);
      return;
    }
    if (Object.hasOwn(indices, event.key)) {
      event.preventDefault();
      select(points[Math.min(last, Math.max(0, indices[event.key]))].day);
    }
  }

  const path = points.map(({ day, avg }, i) => (i ? "L" : "M") + x(day) + " " + (100 - avg)).join(" ");
  return (
    <DashboardCard
      title="Performance overview"
      subtitle="Daily average assessment scores"
      action={
        <select
          aria-label="Performance period"
          value={days}
          onChange={(e) => {
            select(null);
            setDays(Number(e.target.value));
          }}
        >
          {[7, 30, 90].map((n) => (
            <option key={n} value={n}>
              {n} days
            </option>
          ))}
        </select>
      }
    >
      <dl className="ws-results">
        {[
          ["Average score", count ? Math.round(total / count) + "%" : "—"],
          [
            "Success rate",
            decisions.length
              ? Math.round((100 * decisions.filter((s) => s.status === "passed").length) / decisions.length) + "%"
              : "—",
          ],
          ["Submissions", period.length],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {!count ? (
        <EmptyState title="No scored submissions" description="Try a longer period or review new submissions." />
      ) : (
        <figure>
          <div
            className="ws-chart"
            role="slider"
            tabIndex={0}
            aria-label="Daily assessment score"
            aria-valuemin={1}
            aria-valuemax={points.length}
            aria-valuenow={active ? points.indexOf(active) + 1 : points.length}
            aria-valuetext={
              date((active ?? points[points.length - 1]).day) +
              " · " +
              (active ?? points[points.length - 1]).avg.toFixed(1) +
              "%"
            }
            onFocus={() => select(points[points.length - 1].day)}
            onBlur={() => select(null)}
            onKeyDown={move}
            onPointerMove={inspect}
            onPointerDown={inspect}
            onPointerUp={(e) => {
              if (e.pointerType === "touch") inspect(e);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") select(null);
            }}
          >
            {[0, 25, 50, 75, 100].map((v) => (
              <span key={v} style={{ bottom: v + "%" }}>
                <small>{v}%</small>
              </span>
            ))}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id={id} x2="0" y2="1">
                  <stop stopColor="currentColor" stopOpacity=".34" />
                  <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
                </linearGradient>
              </defs>
              {points.length > 1 && (
                <>
                  <path fill={"url(#" + id + ")"} d={path + " L96 100 H4 Z"} />
                  <path
                    d={path}
                    stroke="currentColor"
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                    fill="none"
                  />
                </>
              )}
            </svg>

            {ticks.map((day) => (
              <small key={day} className="ws-tick" style={{ left: x(day) + "%" }}>
                {date(day)}
              </small>
            ))}
            {points.map(({ day, avg }) => (
              <i
                className="ws-point"
                data-selected={day === selection}
                key={day}
                style={{ left: x(day) + "%", bottom: avg + "%" }}
              />
            ))}
            {active && (
              <div
                className="ws-tooltip"
                role="tooltip"
                style={{
                  left: "clamp(68px, " + x(active.day) + "%, 100% - 68px)",
                  bottom: active.avg > 62 ? "10%" : "65%",
                }}
              >
                {date(active.day)} · <strong>{active.avg.toFixed(1)}%</strong>
                <br />
                {active.samples} scored {active.samples === 1 ? "submission" : "submissions"}
              </div>
            )}
          </div>
          <figcaption>
            {date(+start)} – {date(+now)} · {count} scored · {decisions.length} final decision
            {decisions.length === 1 ? "" : "s"}
          </figcaption>
        </figure>
      )}
    </DashboardCard>
  );
}
