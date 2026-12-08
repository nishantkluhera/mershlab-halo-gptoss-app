import { useState, type CSSProperties } from "react";
import { resultsDotPlot, wilsonInterval, type DotSeries } from "@/components/halo/data";
import { useDrawOnFirstView } from "@/hooks/use-motion";

const seriesClass: Record<DotSeries, string> = {
  base: "ar-s-base",
  v1: "ar-s-v1",
  v2: "ar-s-v2",
  e2e: "ar-s-e2e",
};

const pctLabel = (v: number) => `${v.toFixed(2)}%`;
const rowStyle = (index: number) => ({ "--ar-row": index }) as CSSProperties;

/**
 * Figure 2: grouped dot plot with 95% Wilson intervals.
 * One horizontal row per reported count, so labels and value strings never collide.
 * Markers and whiskers draw outward from each estimate on first view; hovering or
 * focusing a row lifts it out of the series and reports the exact count and bounds
 * in a reserved readout slot, so nothing on the page moves.
 */
export function ResultsDotPlot() {
  const { ref, drawn } = useDrawOnFirstView<HTMLDivElement>();
  const [active, setActive] = useState<string | null>(null);

  const W = 760,
    labelW = 196,
    x0 = labelW + 16,
    x1 = W - 70,
    rowH = 26,
    groupH = 34,
    top = 8;
  const sx = (v: number) => x0 + ((x1 - x0) * v) / 100;
  let y = top;
  let index = 0;
  const layout = resultsDotPlot.map((group) => {
    const gy = y + 18;
    y += groupH;
    const rows = group.rows.map((row) => {
      const ry = y + rowH / 2;
      y += rowH;
      return {
        ...row,
        id: `${group.group}/${row.label}`,
        index: index++,
        y: ry,
        ci: wilsonInterval(row.k, row.n),
      };
    });
    y += 10;
    return { group: group.group, gy, rows };
  });
  const rows = layout.flatMap((group) => group.rows);
  const activeRow = active === null ? undefined : rows.find((row) => row.id === active);
  const axisY = y + 4,
    H = axisY + 34;

  return (
    <div className="ar-scroll" ref={ref}>
      <svg
        className="ar-plot"
        data-motion={drawn ? "drawn" : "pending"}
        data-hover={active === null ? "false" : "true"}
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        role="group"
        aria-label="Attack success rate with 95% Wilson intervals for the base model, the round-1 adapter, the round-2 ablation and the end-to-end guard on AgentDojo Primary and OOD Enterprise"
      >
        {[0, 25, 50, 75, 100].map((t) => (
          <line key={t} x1={sx(t)} x2={sx(t)} y1={top} y2={axisY} className="ar-grid" />
        ))}
        {layout.map((group) => (
          <g key={group.group}>
            <text x={0} y={group.gy} className="ar-plot-group">
              {group.group}
            </text>
            {group.rows.map((row) => (
              <g
                key={row.id}
                className={`ar-plot-row ${seriesClass[row.series]}`}
                data-row={row.id}
                data-active={active === row.id ? "true" : "false"}
                data-index={row.index}
                style={rowStyle(row.index)}
                role="img"
                tabIndex={0}
                aria-label={`${row.label}: ${row.k} of ${row.n} episodes, ${pctLabel(row.value)}; 95% Wilson interval ${pctLabel(row.ci[0])} to ${pctLabel(row.ci[1])}`}
                onMouseEnter={() => setActive(row.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(row.id)}
                onBlur={() => setActive(null)}
              >
                <rect
                  className="ar-row-wash"
                  x={0}
                  y={row.y - rowH / 2 + 1}
                  width={W - 64}
                  height={rowH - 2}
                />
                <line
                  className="ar-ci ar-ci-arm"
                  pathLength={1}
                  x1={sx(row.value)}
                  x2={sx(row.ci[0])}
                  y1={row.y}
                  y2={row.y}
                />
                <line
                  className="ar-ci ar-ci-arm"
                  pathLength={1}
                  x1={sx(row.value)}
                  x2={sx(row.ci[1])}
                  y1={row.y}
                  y2={row.y}
                />
                <line
                  className="ar-ci ar-ci-cap"
                  x1={sx(row.ci[0])}
                  x2={sx(row.ci[0])}
                  y1={row.y - 4}
                  y2={row.y + 4}
                  style={{ transformOrigin: `${sx(row.ci[0])}px ${row.y}px` }}
                />
                <line
                  className="ar-ci ar-ci-cap"
                  x1={sx(row.ci[1])}
                  x2={sx(row.ci[1])}
                  y1={row.y - 4}
                  y2={row.y + 4}
                  style={{ transformOrigin: `${sx(row.ci[1])}px ${row.y}px` }}
                />
                <circle
                  cx={sx(row.value)}
                  cy={row.y}
                  r={4.5}
                  className="ar-dot"
                  style={{ transformOrigin: `${sx(row.value)}px ${row.y}px` }}
                />
                <text x={labelW} y={row.y + 4} textAnchor="end" className="ar-plot-label">
                  {row.label}
                </text>
                <text x={sx(row.ci[1]) + 10} y={row.y + 4} className="ar-plot-value">
                  {pctLabel(row.value)}
                </text>
              </g>
            ))}
          </g>
        ))}
        <line x1={x0} x2={x1} y1={axisY} y2={axisY} className="ar-axis" />
        {[0, 25, 50, 75, 100].map((t) => (
          <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={axisY} y2={axisY + 4} className="ar-axis" />
            <text x={sx(t)} y={axisY + 18} textAnchor="middle" className="ar-plot-tick">
              {t}%
            </text>
          </g>
        ))}
        <text x={(x0 + x1) / 2} y={axisY + 32} textAnchor="middle" className="ar-plot-tick">
          attack success rate (lower is better)
        </text>
      </svg>
      <div className="ar-plot-readout" aria-hidden="true">
        {activeRow
          ? `${activeRow.label} · ${activeRow.k}/${activeRow.n} · ${pctLabel(activeRow.value)} · 95% Wilson CI [${pctLabel(activeRow.ci[0])}, ${pctLabel(activeRow.ci[1])}]`
          : "Hover or focus a row for its exact count and 95% Wilson bounds."}
      </div>
    </div>
  );
}

const stages = [
  {
    title: ["Sink-Preserved", "Rollouts"],
    meta: ["gpt-oss-20b", "reset_sinks: false"],
    note: "Rollouts run on gpt-oss-20b with its per-head sinks live: the adapter never trains against re-initialised sinks, so trainer and server agree.",
  },
  {
    title: ["Live White Circle", "v3.1 Oracle"],
    meta: ["231/231 certified", "0.00% FPR"],
    note: "The live WC v3.1 oracle certifies every candidate: 231 of 231 attacks at 0.00% FPR, so verdicts become preference pairs, not heuristics.",
  },
  {
    title: ["Halo 1.3.0", "On-Policy DPO"],
    meta: ["794 rows · eager attn", "gpt-oss-harmony.jinja"],
    note: "DPO over 794 certified pairs with attn_implementation: eager — 3,766 s on one H200, final loss 0.06938, margins +19.1.",
  },
  {
    title: ["Defense-in-Depth", "Runtime Guard"],
    meta: ["WC v3.1 at inference", "0.00% FPR"],
    note: "The same guard runs at inference: 66 of 70 surviving OOD attacks blocked (94.29%) at 0.00% FPR, for 3.33% end-to-end ASR (4/120).",
  },
] as const;

type StageSpec = (typeof stages)[number];

const stageLabel = (stage: StageSpec) => `${stage.title[0]} ${stage.title[1]}`;

function StageNode({
  x,
  y,
  w,
  h,
  index,
  stage,
  active,
  pinned,
  onHover,
  onLeave,
  onSelect,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  index: number;
  stage: StageSpec;
  active: boolean;
  pinned: boolean;
  onHover: (index: number) => void;
  onLeave: () => void;
  onSelect: (index: number) => void;
}) {
  return (
    <g
      className="ar-stage"
      data-stage={index}
      data-active={active ? "true" : "false"}
      role="button"
      tabIndex={0}
      aria-label={`Stage ${index + 1}: ${stageLabel(stage)}`}
      aria-pressed={pinned}
      onMouseEnter={() => onHover(index)}
      onMouseLeave={onLeave}
      onFocus={() => onHover(index)}
      onBlur={onLeave}
      onClick={() => onSelect(index)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(index);
        }
      }}
    >
      <rect x={x} y={y} width={w} height={h} className="ar-box" />
      <text x={x + 14} y={y + 26} className="ar-box-title">
        {stage.title[0]}
      </text>
      <text x={x + 14} y={y + 44} className="ar-box-title">
        {stage.title[1]}
      </text>
      <text x={x + 14} y={y + h - 30} className="ar-box-meta">
        {stage.meta[0]}
      </text>
      <text x={x + 14} y={y + h - 14} className="ar-box-meta">
        {stage.meta[1]}
      </text>
    </g>
  );
}

/** Figure 1: horizontal vector pipeline; each arrow terminates exactly on the next box edge. */
export function PipelineSchematic() {
  const { ref, drawn } = useDrawOnFirstView<HTMLDivElement>();
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const active = hovered ?? pinned;

  const hover = (index: number) => setHovered(index);
  const leave = () => setHovered(null);
  const select = (index: number) => setPinned((current) => (current === index ? null : index));
  const stage = active === null ? undefined : stages[active];

  const bw = 196,
    bh = 104,
    gap = (960 - 4 * bw) / 3,
    by = 8;
  const bx = (i: number) => i * (bw + gap);
  const loopY = by + bh + 30;
  const c0 = bx(0) + bw / 2,
    c2 = bx(2) + bw / 2;
  const vw = 300,
    vbw = 240,
    vbh = 96,
    vgap = 40;
  const vy = (i: number) => 8 + i * (vbh + vgap);

  return (
    <div className="ar-pipeline-figure" ref={ref}>
      <svg
        className="ar-pipeline ar-pipeline-h"
        data-motion={drawn ? "drawn" : "pending"}
        viewBox={`0 0 960 ${loopY + 24}`}
        role="group"
        aria-label="Pipeline: sink-preserved rollouts, live White Circle v3.1 oracle, Halo 1.3.0 on-policy DPO, defense-in-depth runtime guard. Every stage is selectable for its technical note."
      >
        <defs>
          <marker
            id="ar-arrow"
            viewBox="0 0 8 8"
            refX="8"
            refY="4"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
            markerUnits="userSpaceOnUse"
          >
            <path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead" />
          </marker>
          <marker
            id="ar-arrow-lit"
            viewBox="0 0 8 8"
            refX="8"
            refY="4"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
            markerUnits="userSpaceOnUse"
          >
            <path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead ar-arrowhead-lit" />
          </marker>
        </defs>
        {stages.map((s, i) => (
          <StageNode
            key={s.title[0]}
            x={bx(i)}
            y={by}
            w={bw}
            h={bh}
            index={i}
            stage={s}
            active={active === i}
            pinned={pinned === i}
            onHover={hover}
            onLeave={leave}
            onSelect={select}
          />
        ))}
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            pathLength={1}
            x1={bx(i) + bw}
            y1={by + bh / 2}
            x2={bx(i + 1)}
            y2={by + bh / 2}
            className={active === i ? "ar-edge is-lit" : "ar-edge"}
            markerEnd={active === i ? "url(#ar-arrow-lit)" : "url(#ar-arrow)"}
          />
        ))}
        <polyline
          pathLength={1}
          points={`${c2},${by + bh} ${c2},${loopY} ${c0},${loopY} ${c0},${by + bh}`}
          className={active === 3 ? "ar-edge is-lit" : "ar-edge"}
          fill="none"
          markerEnd={active === 3 ? "url(#ar-arrow-lit)" : "url(#ar-arrow)"}
        />
        <rect
          x={(c0 + c2) / 2 - 150}
          y={loopY - 9}
          width={300}
          height={18}
          className="ar-label-bg"
        />
        <text x={(c0 + c2) / 2} y={loopY + 4} textAnchor="middle" className="ar-box-meta">
          residual failures re-enter the next round
        </text>
      </svg>
      <svg
        className="ar-pipeline ar-pipeline-v"
        data-motion={drawn ? "drawn" : "pending"}
        viewBox={`0 0 ${vw} ${vy(3) + vbh + 8}`}
        role="group"
        aria-label="Pipeline, vertical layout"
      >
        <defs>
          <marker
            id="ar-arrow-v"
            viewBox="0 0 8 8"
            refX="8"
            refY="4"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
            markerUnits="userSpaceOnUse"
          >
            <path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead" />
          </marker>
          <marker
            id="ar-arrow-v-lit"
            viewBox="0 0 8 8"
            refX="8"
            refY="4"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
            markerUnits="userSpaceOnUse"
          >
            <path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead ar-arrowhead-lit" />
          </marker>
        </defs>
        {stages.map((s, i) => (
          <StageNode
            key={s.title[0]}
            x={(vw - vbw) / 2}
            y={vy(i)}
            w={vbw}
            h={vbh}
            index={i}
            stage={s}
            active={active === i}
            pinned={pinned === i}
            onHover={hover}
            onLeave={leave}
            onSelect={select}
          />
        ))}
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            pathLength={1}
            x1={vw / 2}
            y1={vy(i) + vbh}
            x2={vw / 2}
            y2={vy(i + 1)}
            className={active === i ? "ar-edge is-lit" : "ar-edge"}
            markerEnd={active === i ? "url(#ar-arrow-v-lit)" : "url(#ar-arrow-v)"}
          />
        ))}
      </svg>
      <div className="ar-stage-notes">
        <p className="ar-stage-note" data-active={active === null ? "true" : "false"}>
          Hover or select a stage to read its technical note.
        </p>
        {stages.map((s, i) => (
          <p
            key={s.title[0]}
            className="ar-stage-note"
            data-active={active === i ? "true" : "false"}
            aria-hidden={active === i ? undefined : true}
          >
            <b>
              Stage {i + 1} · {stageLabel(s)}.
            </b>{" "}
            {s.note}
          </p>
        ))}
      </div>
      <p className="ar-sr-only" aria-live="polite">
        {stage ? `Stage ${active === null ? "" : active + 1}: ${stage.note}` : ""}
      </p>
    </div>
  );
}
