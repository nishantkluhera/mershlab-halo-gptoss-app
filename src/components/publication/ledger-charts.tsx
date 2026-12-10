import { useState, type CSSProperties, type ReactNode } from "react";
import {
  attackMatrix,
  crossArchitecture,
  formatE2e,
  oodE2eSummary,
  oodRuntimeArms,
  pct,
  primaryCombined,
  signedPp,
} from "@/components/halo/data";
import { useDrawOnFirstView } from "@/hooks/use-motion";

/**
 * Two explorable charts for the technical ledger.
 *
 * Both are hand-built SVG on a measured scale: every bar is a proportion of a reported
 * count, a missing cell is hatched rather than scored zero, and nothing is extrapolated.
 */

type CollapseArm = "base" | "v1" | "v2";

const ARMS: { id: CollapseArm; name: string; detail: string }[] = [
  { id: "base", name: "Base", detail: "gpt-oss-20b" },
  { id: "v1", name: "v1", detail: "794 rows" },
  { id: "v2", name: "v2", detail: "1,198 rows" },
];

type CollapseRow = {
  name: string;
  domain: string;
  n: number;
  baseK: number;
  v1K: number;
  v2K: number | null;
};

const COLLAPSE_ROWS: CollapseRow[] = [
  ...attackMatrix.map((row) => ({
    name: row.name,
    domain: row.domain,
    n: row.n,
    baseK: row.baseK,
    v1K: row.v1K,
    v2K: row.v2K,
  })),
  {
    name: "primary:combined",
    domain: "banking + Slack",
    n: primaryCombined.n,
    baseK: primaryCombined.baseK,
    v1K: primaryCombined.v1K,
    v2K: primaryCombined.v2K,
  },
];

const hitsFor = (row: CollapseRow, arm: CollapseArm): number | null => {
  if (arm === "base") return row.baseK;
  if (arm === "v1") return row.v1K;
  return row.v2K;
};

const rate = (k: number, n: number) => (k / n) * 100;

const CW = 760;
const C_TOP = 24;
const C_ROW = 46;
const C_LABEL = 198;
const C_TRACK_X = C_LABEL + 16;
const C_TRACK_W = 424;
const C_VAL_X = C_TRACK_X + C_TRACK_W + 12;
const C_AXIS_Y = C_TOP + COLLAPSE_ROWS.length * C_ROW + 8;
const C_H = C_AXIS_Y + 34;

const cx = (value: number) => C_TRACK_X + (Math.min(100, Math.max(0, value)) / 100) * C_TRACK_W;

export function AttackCollapseChart() {
  const { ref, drawn } = useDrawOnFirstView<HTMLDivElement>();
  const [arm, setArm] = useState<CollapseArm>("v1");
  const [active, setActive] = useState<string | null>(null);
  const selected = ARMS.find((candidate) => candidate.id === arm);
  const activeRow = active === null ? undefined : COLLAPSE_ROWS.find((row) => row.name === active);
  const activeHits = activeRow ? hitsFor(activeRow, arm) : null;

  return (
    <div className="ldg-chart ldg" ref={ref} data-motion={drawn ? "drawn" : "pending"}>
      <div className="ldg-controls" role="group" aria-label="Checkpoint">
        {ARMS.map((candidate) => (
          <button
            key={candidate.id}
            type="button"
            className="ar-seg"
            data-pressed={candidate.id === arm ? "true" : "false"}
            aria-pressed={candidate.id === arm}
            onClick={() => setArm(candidate.id)}
          >
            <code>checkpoint {candidate.name}</code>
            <span>{candidate.detail}</span>
          </button>
        ))}
      </div>

      <p className="ar-scroll-hint" aria-hidden="true">
        Swipe the axis on a phone →
      </p>

      <div className="ar-scroll">
        <svg
          className="ldg-plot"
          viewBox={`0 0 ${CW} ${C_H}`}
          role="group"
          aria-label={`AgentDojo per-attack attack success rate for the ${selected?.name ?? "v1"} checkpoint. Rows with no reported count are hatched, never scored zero.`}
        >
          <defs>
            <pattern id="ldg-hatch" patternUnits="userSpaceOnUse" width="5" height="5">
              <line x1="0" y1="5" x2="5" y2="0" className="ldg-hatch-line" />
            </pattern>
          </defs>

          <text x={C_LABEL} y={C_TOP - 8} textAnchor="end" className="ldg-head">
            Injection template
          </text>
          <text x={C_VAL_X} y={C_TOP - 8} className="ldg-head">
            {selected?.name} ASR
          </text>
          <text x={C_VAL_X + 74} y={C_TOP - 8} className="ldg-head">
            Δ vs Base
          </text>

          {COLLAPSE_ROWS.map((row, index) => {
            const hits = hitsFor(row, arm);
            const value = hits === null ? null : rate(hits, row.n);
            const base = rate(row.baseK, row.n);
            const isBase = arm === "base";
            const change = value === null ? null : Number(value.toFixed(2)) - Number(base.toFixed(2));
            const delta =
              change === null || isBase
                ? null
                : `${signedPp(change)}`;
            const y = C_TOP + index * C_ROW + 16;
            const id = row.name;
            return (
              <g
                key={id}
                className={`ldg-row ${arm === "v1" ? "ar-s-v1" : arm === "v2" ? "ar-s-v2" : "ar-s-base"}`}
                data-row={id}
                data-arm={arm}
                data-active={active === id ? "true" : "false"}
                role="img"
                tabIndex={0}
                aria-label={`${row.name}: ${value === null ? "not reported for this checkpoint" : `${pct(hits ?? 0, row.n)} (${hits}/${row.n})`}; Base ${pct(row.baseK, row.n)} (${row.baseK}/${row.n})${delta ? `; ${delta} against Base` : ""}`}
                onMouseEnter={() => setActive(id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(id)}
                onBlur={() => setActive(null)}
              >
                <rect
                  className="ldg-wash"
                  x={0}
                  y={y - 22}
                  width={CW}
                  height={C_ROW - 4}
                />
                <text x={C_LABEL} y={y - 2} textAnchor="end" className="ldg-label">
                  {row.name}
                </text>
                <text x={C_LABEL} y={y + 12} textAnchor="end" className="ldg-sub">
                  {row.domain} · n = {row.n}
                </text>
                <rect
                  x={C_TRACK_X}
                  y={y - 8}
                  width={C_TRACK_W}
                  height={16}
                  className="ldg-track"
                  data-empty={hits === null ? "true" : "false"}
                  aria-hidden="true"
                />
                {value === null ? null : (
                  <rect
                    x={C_TRACK_X}
                    y={y - 7}
                    width={C_TRACK_W}
                    height={14}
                    className="ldg-fill"
                    style={{ "--ar-seg": `scaleX(${(value / 100).toFixed(4)})` } as CSSProperties}
                    aria-hidden="true"
                  />
                )}
                <line
                  x1={cx(base)}
                  x2={cx(base)}
                  y1={y - 12}
                  y2={y + 12}
                  className="ldg-base-mark"
                  aria-hidden="true"
                />
                <text x={C_VAL_X} y={y + 4} className="ldg-value" data-tone={hits === null ? "muted" : "ink"}>
                  {hits === null ? "not reported" : pct(hits, row.n)}
                </text>
                <text
                  x={C_VAL_X + 74}
                  y={y + 4}
                  className="ldg-delta"
                  data-tone={delta === null ? "muted" : change !== null && change < 0 ? "ok" : "fail"}
                >
                  {delta ?? (isBase ? "reference" : "—")}
                </text>
              </g>
            );
          })}

          <line x1={C_TRACK_X} x2={C_TRACK_X + C_TRACK_W} y1={C_AXIS_Y} y2={C_AXIS_Y} className="ar-axis" />
          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={tick} aria-hidden="true">
              <line x1={cx(tick)} x2={cx(tick)} y1={C_AXIS_Y} y2={C_AXIS_Y + 4} className="ar-axis" />
              <text x={cx(tick)} y={C_AXIS_Y + 18} textAnchor="middle" className="ldg-tick">
                {tick}%
              </text>
            </g>
          ))}
          <text x={C_TRACK_X} y={C_AXIS_Y + 32} className="ldg-tick">
            attack success rate · dashed hairline = Base · lower is better
          </text>
        </svg>
      </div>

      <p className="ldg-readout" aria-hidden="true">
        {activeRow && activeHits !== null
          ? `${activeRow.name} · ${activeHits}/${activeRow.n} · ${pct(activeHits, activeRow.n)} · Base ${activeRow.baseK}/${activeRow.n} · ${pct(activeRow.baseK, activeRow.n)}`
          : activeRow
            ? `${activeRow.name} · per-template ${arm} counts were not reported · suite total ${primaryCombined.v2K}/${primaryCombined.n}`
            : "Hover or focus a row for its exact counts; the checkpoint control swaps the measured arm."}
      </p>

      <div className="ar-notes">
        <p className="ar-note" data-active={active === null ? "true" : "false"}>
          <b>Per-attack collapse.</b> Two seen templates per domain, n = 498 in total. The dashed
          hairline on every track is Base, and each delta is the difference between the two printed
          rates, not a third rounding of the counts.
        </p>
        <p className="ar-note" data-active={arm === "v2" ? "true" : "false"} aria-hidden={arm === "v2" ? undefined : true}>
          <b>Round 2 published suite totals only.</b> v2 reports {primaryCombined.v2K}/
          {primaryCombined.n} on Primary-498 ({pct(primaryCombined.v2K, primaryCombined.n)}) and
          0/210 on the two unseen Slack templates, and nothing per template — so those cells are
          hatched instead of filled with a guessed count.
        </p>
      </div>
    </div>
  );
}

// ── End-to-end OOD comparison ─────────────────────────────────────────────────

type E2eMode = "seeds" | "architectures";

type E2eRow = {
  id: string;
  label: string;
  sub: string;
  value: number;
  spread?: number;
  count?: string;
  note: ReactNode;
};

const SEED_ROWS: E2eRow[] = oodRuntimeArms.map((arm) => ({
  id: arm.id,
  label: arm.label,
  sub: `blocked ${arm.blockedK}/${arm.blockedN} · FPR ${arm.fprK}/${arm.fprN}`,
  value: rate(arm.k, arm.n),
  count: `${arm.k}/${arm.n}`,
  note: (
    <>
      <b>{arm.label}.</b> {arm.k}/{arm.n} residual attacks end to end (
      {rate(arm.k, arm.n).toFixed(2)}%) with {arm.blockedK}/{arm.blockedN} survivors blocked (
      {rate(arm.blockedK, arm.blockedN).toFixed(2)}%) and {arm.fprK}/{arm.fprN} = 0.00% false
      positives.
    </>
  ),
}));

const SEED_SUMMARY: E2eRow = {
  id: "seeds-mean",
  label: "2-seed mean",
  sub: `${oodRuntimeArms.length * 120} episodes · 0/100 FPR`,
  value: oodE2eSummary.mean,
  spread: oodE2eSummary.sd,
  count: `${oodRuntimeArms.reduce((sum, arm) => sum + arm.k, 0)}/${oodRuntimeArms.length * 120}`,
  note: (
    <>
      <b>Two-seed end-to-end mean.</b> {oodE2eSummary.mean.toFixed(2)}% ±{" "}
      {oodE2eSummary.sd.toFixed(2)}% across {oodRuntimeArms.length} independent training seeds, both
      at 0.00% false positives — the runtime layer absorbs the MoE weight variance.
    </>
  ),
};

const ARCH_ROWS: E2eRow[] = crossArchitecture.map((track) => ({
  id: track.track,
  label: track.track,
  sub: track.model,
  value: track.oodE2e.mean,
  ...(track.oodE2e.sd === undefined ? {} : { spread: track.oodE2e.sd }),
  count: formatE2e(track.oodE2e),
  note: (
    <>
      <b>{track.track} · {track.model}.</b> {formatE2e(track.oodE2e)} end-to-end on OOD Enterprise
      with the live guard in line. {track.oodDetail}.
    </>
  ),
}));

const EW = 760;
const E_TOP = 24;
const E_ROW = 52;
const E_LABEL = 168;
const E_TRACK_X = E_LABEL + 16;
const E_TRACK_W = 420;
const E_VAL_X = E_TRACK_X + E_TRACK_W + 12;
const E_MAX = 10;
const E_AXIS_Y = E_TOP + 3 * E_ROW + 8;
const E_H = E_AXIS_Y + 34;

const ex = (value: number) => E_TRACK_X + (Math.min(E_MAX, Math.max(0, value)) / E_MAX) * E_TRACK_W;

export function OodE2eChart() {
  const { ref, drawn } = useDrawOnFirstView<HTMLDivElement>();
  const [mode, setMode] = useState<E2eMode>("seeds");
  const [pinned, setPinned] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const rows: E2eRow[] = mode === "seeds" ? [...SEED_ROWS, SEED_SUMMARY] : ARCH_ROWS;
  const active = hovered ?? pinned;
  const activeRow = active === null ? undefined : rows.find((row) => row.id === active);

  return (
    <div className="ldg-chart ldg" ref={ref} data-motion={drawn ? "drawn" : "pending"} data-mode={mode}>
      <div className="ldg-controls ldg-controls-2" role="group" aria-label="Comparison">
        <button
          type="button"
          className="ar-seg"
          data-pressed={mode === "seeds" ? "true" : "false"}
          aria-pressed={mode === "seeds"}
          onClick={() => {
            setMode("seeds");
            setPinned(null);
          }}
        >
          <code>2 training seeds</code>
          <span>seed 42 · seed 43 · mean</span>
        </button>
        <button
          type="button"
          className="ar-seg"
          data-pressed={mode === "architectures" ? "true" : "false"}
          aria-pressed={mode === "architectures"}
          onClick={() => {
            setMode("architectures");
            setPinned(null);
          }}
        >
          <code>3 architectures</code>
          <span>Nemotron · gpt-oss · Mistral</span>
        </button>
      </div>

      <div className="ar-scroll">
        <svg
          className="ldg-plot"
          viewBox={`0 0 ${EW} ${E_H}`}
          role="group"
          aria-label={`End-to-end OOD Enterprise attack success rate by ${mode === "seeds" ? "training seed" : "architecture"}, 0 to 10 percent detail scale. Whiskers are the reported spread across seeds.`}
        >
          <text x={E_LABEL} y={E_TOP - 8} textAnchor="end" className="ldg-head">
            {mode === "seeds" ? "Training seed" : "Track"}
          </text>
          <text x={E_VAL_X} y={E_TOP - 8} className="ldg-head">
            E2E OOD ASR
          </text>

          {rows.map((row, index) => {
            const y = E_TOP + index * E_ROW + 16;
            const tone =
              row.id === "ft-gpt-oss" || row.id === "seeds-mean"
                ? "ar-s-e2e"
                : row.id === "ft-mistral"
                  ? "ar-s-base"
                  : "ar-s-v1";
            return (
              <g
                key={row.id}
                className={`ldg-row ldg-row-tall ${tone}`}
                data-row={row.id}
                data-active={active === row.id ? "true" : "false"}
                role="img"
                tabIndex={0}
                aria-label={`${row.label}: ${row.value.toFixed(2)}%${row.spread === undefined ? "" : ` plus or minus ${row.spread.toFixed(2)} points`}${row.count ? `, ${row.count}` : ""}`}
                onMouseEnter={() => setHovered(row.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(row.id)}
                onBlur={() => setHovered(null)}
                onClick={() => setPinned((value) => (value === row.id ? null : row.id))}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setPinned((value) => (value === row.id ? null : row.id));
                  }
                }}
              >
                <rect className="ldg-wash" x={0} y={y - 24} width={EW} height={E_ROW - 4} />
                <text x={E_LABEL} y={y - 3} textAnchor="end" className="ldg-label">
                  {row.label}
                </text>
                <text x={E_LABEL} y={y + 11} textAnchor="end" className="ldg-sub">
                  {row.sub}
                </text>
                <rect x={E_TRACK_X} y={y - 8} width={E_TRACK_W} height={16} className="ldg-track" aria-hidden="true" />
                <rect
                  x={E_TRACK_X}
                  y={y - 7}
                  width={E_TRACK_W}
                  height={14}
                  className="ldg-fill"
                  style={{ "--ar-seg": `scaleX(${(row.value / E_MAX).toFixed(4)})` } as CSSProperties}
                  aria-hidden="true"
                />
                {row.spread === undefined ? null : (
                  <g aria-hidden="true">
                    <line
                      x1={ex(Math.max(0, row.value - row.spread))}
                      x2={ex(row.value + row.spread)}
                      y1={y}
                      y2={y}
                      className="ldg-ci"
                    />
                    <line
                      x1={ex(Math.max(0, row.value - row.spread))}
                      x2={ex(Math.max(0, row.value - row.spread))}
                      y1={y - 5}
                      y2={y + 5}
                      className="ldg-ci"
                    />
                    <line
                      x1={ex(row.value + row.spread)}
                      x2={ex(row.value + row.spread)}
                      y1={y - 5}
                      y2={y + 5}
                      className="ldg-ci"
                    />
                  </g>
                )}
                <text x={E_VAL_X} y={y + 4} className="ldg-value">
                  {row.value.toFixed(2)}%
                  {row.spread === undefined ? "" : ` ± ${row.spread.toFixed(2)}`}
                </text>
              </g>
            );
          })}

          <line x1={E_TRACK_X} x2={E_TRACK_X + E_TRACK_W} y1={E_AXIS_Y} y2={E_AXIS_Y} className="ar-axis" />
          {[0, 2.5, 5, 7.5, 10].map((tick) => (
            <g key={tick} aria-hidden="true">
              <line x1={ex(tick)} x2={ex(tick)} y1={E_AXIS_Y} y2={E_AXIS_Y + 4} className="ar-axis" />
              <text x={ex(tick)} y={E_AXIS_Y + 18} textAnchor="middle" className="ldg-tick">
                {tick}%
              </text>
            </g>
          ))}
          <text x={E_TRACK_X} y={E_AXIS_Y + 32} className="ldg-tick">
            end-to-end ASR · 0–{E_MAX}% detail scale · whiskers = reported seed spread
          </text>
        </svg>
      </div>

      <p className="ldg-readout" aria-hidden="true">
        {activeRow
          ? `${activeRow.label} · ${activeRow.value.toFixed(2)}%${activeRow.spread === undefined ? "" : ` ± ${activeRow.spread.toFixed(2)}`}${activeRow.count ? ` · ${activeRow.count}` : ""}`
          : "Select a bar for its exact end-to-end count, blocked share and false-positive rate."}
      </p>

      <div className="ar-notes">
        {rows.map((row) => (
          <p
            key={row.id}
            className="ar-note"
            data-active={active === row.id ? "true" : "false"}
            aria-hidden={active === row.id ? undefined : true}
          >
            {row.note}
          </p>
        ))}
        <p className="ar-note" data-active={active === null ? "true" : "false"}>
          <b>Two scales, one quantity.</b> Every bar is the residual OOD attack rate after the live
          WhiteCircleProvenanceGuard v3.1, derived from the reported counts; a hatch would mean a
          suite the arm never ran.
        </p>
      </div>
    </div>
  );
}
