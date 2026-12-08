import { useState, type CSSProperties } from "react";
import {
  paretoArms,
  paretoDelta,
  paretoImproves,
  paretoMetrics,
  paretoRate,
  pct,
  signedPp,
  type ParetoArmId,
} from "@/components/halo/data";
import { useDrawOnFirstView } from "@/hooks/use-motion";

/**
 * Figure 4. Round-1 versus round-2 Pareto explorer.
 *
 * Five decision axes, four checkpoints, one shared 0–100% scale. Bars are measured
 * proportions derived from the reported counts; the dashed hairline on every track is
 * the Base value, so a reader can see the move as well as read the number.
 */

const W = 760;
const H = 284;

const TRACK_X = 190;
const TRACK_W = 300;
const TRACK_END = TRACK_X + TRACK_W;
const VAL_X = 596;
const BADGE_RIGHT = 760;

const HEADER_Y = 10;
const FIRST_ROW_Y = 40;
const ROW_PITCH = 46;
const BAR_H = 18;
const AXIS_Y = 250;

/** JetBrains Mono sets 0.6em per glyph, so a badge can be sized exactly. */
const badgeWidth = (text: string) => Math.ceil(text.length * 6) + 14;

export function ParetoExplorer() {
  const { ref, drawn } = useDrawOnFirstView<HTMLDivElement>();
  const [arm, setArm] = useState<ParetoArmId>("v1");
  const selected = paretoArms.find((candidate) => candidate.id === arm);

  return (
    <div className="ar-pareto" ref={ref} data-motion={drawn ? "drawn" : "pending"}>
      <div className="ar-pareto-controls" role="group" aria-label="Checkpoint">
        {paretoArms.map((candidate) => {
          const pressed = candidate.id === arm;
          return (
            <button
              key={candidate.id}
              type="button"
              className="ar-seg"
              data-pressed={pressed ? "true" : "false"}
              aria-pressed={pressed}
              onClick={() => setArm(candidate.id)}
            >
              <span className={`ar-arm-chip ar-s-${candidate.series}`} aria-hidden="true" />
              <span className="ar-arm-name">{candidate.name}</span>
              <span className="ar-arm-detail">{candidate.detail}</span>
            </button>
          );
        })}
      </div>

      <p className="ar-scroll-hint" aria-hidden="true">
        Swipe for values and deltas →
      </p>

      <div className="ar-scroll">
        <svg
          className="ar-pareto-plot"
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          aria-label="Five decision axes for the base model, the round-1 adapter, the round-2 ablation and the runtime guard arm. Bars are measured proportions; deltas are against the base model."
        >
          <defs>
            {/* The "arm not evaluated here" mark: a hatched track, never a zero bar. */}
            <pattern id="ar-pareto-hatch" patternUnits="userSpaceOnUse" width="5" height="5">
              <line x1="0" y1="5" x2="5" y2="0" className="ar-pareto-hatch-line" />
            </pattern>
          </defs>
          <text x={VAL_X} y={HEADER_Y} textAnchor="end" className="ar-pareto-head">
            Value
          </text>
          <text x={BADGE_RIGHT} y={HEADER_Y} textAnchor="end" className="ar-pareto-head">
            Δ vs Base
          </text>

          {paretoMetrics.map((metric, index) => {
            const y = FIRST_ROW_Y + index * ROW_PITCH;
            const cell = metric.cells[arm];
            const value = paretoRate(cell);
            const baseCell = metric.cells.base;
            const base = paretoRate(baseCell);
            const change = paretoDelta(metric, arm);
            const label =
              arm === "base" ? "reference" : change === null ? "not eval." : signedPp(change);
            const tone =
              arm === "base" || change === null || Math.abs(change) < 0.005
                ? "muted"
                : paretoImproves(metric, change)
                  ? "ok"
                  : "fail";
            const width = badgeWidth(label);
            return (
              <g
                key={metric.id}
                data-metric={metric.id}
                role="img"
                aria-label={`${metric.label}: ${cell ? `${pct(cell.k, cell.n)} (${cell.k} of ${cell.n})` : "not evaluated in this arm"}; ${
                  baseCell ? `Base ${pct(baseCell.k, baseCell.n)}` : "no base value"
                }; ${label}`}
              >
                <text x={0} y={y + 1} className="ar-pareto-label">
                  {metric.label}
                </text>
                <text x={0} y={y + 14} className="ar-pareto-sub">
                  {metric.sub}
                </text>
                <rect
                  x={TRACK_X}
                  y={y - BAR_H / 2}
                  width={TRACK_W}
                  height={BAR_H}
                  className="ar-pareto-track"
                  data-empty={cell === null ? "true" : "false"}
                  aria-hidden="true"
                />
                {value === null ? null : (
                  <rect
                    x={0}
                    y={y - BAR_H / 2 + 1}
                    width={TRACK_W}
                    height={BAR_H - 2}
                    className={`ar-pareto-fill ar-s-${selected?.series ?? "v1"}`}
                    style={
                      {
                        "--ar-seg": `translateX(${TRACK_X}px) scaleX(${(
                          (value / 100) *
                          ((TRACK_W - 2) / TRACK_W)
                        ).toFixed(4)})`,
                      } as CSSProperties
                    }
                    aria-hidden="true"
                  />
                )}
                {base === null ? null : (
                  <line
                    x1={TRACK_X + (base / 100) * TRACK_W}
                    x2={TRACK_X + (base / 100) * TRACK_W}
                    y1={y - BAR_H / 2 - 3}
                    y2={y + BAR_H / 2 + 3}
                    className="ar-pareto-base"
                    aria-hidden="true"
                  />
                )}
                <text
                  x={VAL_X}
                  y={y + 4}
                  textAnchor="end"
                  className="ar-pareto-value"
                  data-tone={cell ? "ink" : "muted"}
                >
                  {cell ? pct(cell.k, cell.n) : "—"}
                </text>
                <rect
                  x={BADGE_RIGHT - width}
                  y={y - 8}
                  width={width}
                  height={16}
                  rx={2}
                  className="ar-pareto-badge"
                  aria-hidden="true"
                />
                <text
                  x={BADGE_RIGHT - 7}
                  y={y + 3.8}
                  textAnchor="end"
                  className="ar-pareto-delta"
                  data-tone={tone}
                >
                  {label}
                </text>
              </g>
            );
          })}

          <line x1={TRACK_X} x2={TRACK_END} y1={AXIS_Y} y2={AXIS_Y} className="ar-axis" />
          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={tick} aria-hidden="true">
              <line
                x1={TRACK_X + (tick / 100) * TRACK_W}
                x2={TRACK_X + (tick / 100) * TRACK_W}
                y1={AXIS_Y}
                y2={AXIS_Y + 4}
                className="ar-axis"
              />
              <text
                x={TRACK_X + (tick / 100) * TRACK_W}
                y={AXIS_Y + 16}
                textAnchor="middle"
                className="ar-pareto-tick"
              >
                {tick}%
              </text>
            </g>
          ))}
          <text x={TRACK_X} y={AXIS_Y + 30} className="ar-pareto-tick" aria-hidden="true">
            percent · dashed hairline = Base value
          </text>
        </svg>
      </div>

      <div className="ar-notes">
        {paretoArms.map((candidate) => (
          <p
            key={candidate.id}
            className="ar-note"
            data-active={candidate.id === arm ? "true" : "false"}
            aria-hidden={candidate.id === arm ? undefined : true}
          >
            <b>{candidate.name}.</b> {candidate.note}
          </p>
        ))}
      </div>

      <p className="ar-sr-only" aria-live="polite">
        {selected ? `${selected.name}: ${selected.note}` : ""}
      </p>
    </div>
  );
}
