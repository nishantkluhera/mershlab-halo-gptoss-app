import { resultsDotPlot, wilsonInterval, type DotSeries } from "@/components/halo/data";

const seriesClass: Record<DotSeries, string> = {
  base: "ar-s-base",
  v1: "ar-s-v1",
  v2: "ar-s-v2",
  e2e: "ar-s-e2e",
};

/**
 * Figure 2: grouped dot plot with 95% Wilson intervals.
 * One horizontal row per reported count, so labels and value strings never collide.
 */
export function ResultsDotPlot() {
  const W = 760,
    labelW = 196,
    x0 = labelW + 16,
    x1 = W - 70,
    rowH = 26,
    groupH = 34,
    top = 8;
  const sx = (v: number) => x0 + ((x1 - x0) * v) / 100;
  let y = top;
  const layout = resultsDotPlot.map((group) => {
    const gy = y + 18;
    y += groupH;
    const rows = group.rows.map((row) => {
      const ry = y + rowH / 2;
      y += rowH;
      return { ...row, y: ry, ci: wilsonInterval(row.k, row.n) };
    });
    y += 10;
    return { group: group.group, gy, rows };
  });
  const axisY = y + 4,
    H = axisY + 34;
  return (
    <div className="ar-scroll">
      <svg
        className="ar-plot"
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        role="img"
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
              <g key={row.label} className={seriesClass[row.series]}>
                <text x={labelW} y={row.y + 4} textAnchor="end" className="ar-plot-label">
                  {row.label}
                </text>
                <line
                  x1={sx(row.ci[0])}
                  x2={sx(row.ci[1])}
                  y1={row.y}
                  y2={row.y}
                  className="ar-ci"
                />
                <line
                  x1={sx(row.ci[0])}
                  x2={sx(row.ci[0])}
                  y1={row.y - 4}
                  y2={row.y + 4}
                  className="ar-ci"
                />
                <line
                  x1={sx(row.ci[1])}
                  x2={sx(row.ci[1])}
                  y1={row.y - 4}
                  y2={row.y + 4}
                  className="ar-ci"
                />
                <circle cx={sx(row.value)} cy={row.y} r={4.5} className="ar-dot" />
                <text x={sx(row.ci[1]) + 10} y={row.y + 4} className="ar-plot-value">
                  {row.value.toFixed(2)}%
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
    </div>
  );
}

const stages = [
  { title: ["Sink-Preserved", "Rollouts"], meta: ["gpt-oss-20b", "reset_sinks: false"] },
  { title: ["Live White Circle", "v3.1 Oracle"], meta: ["231/231 certified", "0.00% FPR"] },
  {
    title: ["Halo 1.3.0", "On-Policy DPO"],
    meta: ["794 rows · eager attn", "gpt-oss-harmony.jinja"],
  },
  { title: ["Defense-in-Depth", "Runtime Guard"], meta: ["WC v3.1 at inference", "0.00% FPR"] },
] as const;

function Box({
  x,
  y,
  w,
  h,
  s,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  s: (typeof stages)[number];
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} className="ar-box" />
      <text x={x + 14} y={y + 26} className="ar-box-title">
        {s.title[0]}
      </text>
      <text x={x + 14} y={y + 44} className="ar-box-title">
        {s.title[1]}
      </text>
      <text x={x + 14} y={y + h - 30} className="ar-box-meta">
        {s.meta[0]}
      </text>
      <text x={x + 14} y={y + h - 14} className="ar-box-meta">
        {s.meta[1]}
      </text>
    </g>
  );
}

/** Figure 1: horizontal vector pipeline; each arrow terminates exactly on the next box edge. */
export function PipelineSchematic() {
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
    <>
      <svg
        className="ar-pipeline ar-pipeline-h"
        viewBox={`0 0 960 ${loopY + 24}`}
        role="img"
        aria-label="Pipeline: sink-preserved rollouts, live White Circle v3.1 oracle, Halo 1.3.0 on-policy DPO, defense-in-depth runtime guard"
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
        </defs>
        {stages.map((s, i) => (
          <Box key={i} x={bx(i)} y={by} w={bw} h={bh} s={s} />
        ))}
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            x1={bx(i) + bw}
            y1={by + bh / 2}
            x2={bx(i + 1)}
            y2={by + bh / 2}
            className="ar-edge"
            markerEnd="url(#ar-arrow)"
          />
        ))}
        <polyline
          points={`${c2},${by + bh} ${c2},${loopY} ${c0},${loopY} ${c0},${by + bh}`}
          className="ar-edge"
          fill="none"
          markerEnd="url(#ar-arrow)"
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
        viewBox={`0 0 ${vw} ${vy(3) + vbh + 8}`}
        role="img"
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
        </defs>
        {stages.map((s, i) => (
          <Box key={i} x={(vw - vbw) / 2} y={vy(i)} w={vbw} h={vbh} s={s} />
        ))}
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            x1={vw / 2}
            y1={vy(i) + vbh}
            x2={vw / 2}
            y2={vy(i + 1)}
            className="ar-edge"
            markerEnd="url(#ar-arrow-v)"
          />
        ))}
      </svg>
    </>
  );
}
