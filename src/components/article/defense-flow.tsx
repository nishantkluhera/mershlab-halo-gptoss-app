import { useState, type CSSProperties, type ReactNode } from "react";
import {
  attackMatrix,
  oodCounts,
  oodE2eSummary,
  oodRuntimeArms,
  rows,
  significance,
  sinkHeads,
  sinkTotals,
  study,
  trainingRounds,
  type Row,
} from "@/components/halo/data";
import { useDrawOnFirstView } from "@/hooks/use-motion";

/**
 * Figure 3. Attention-sink stability feeding a defense-in-depth flow.
 *
 * The strip on top is the prerequisited: `reset_sinks: false` keeps every head's sink
 * slot in place, so the trainer and the vLLM server optimise the same function. The
 * three stages below are the collapse itself — 91.67% of unseen OOD episodes are
 * hijacked by the base model, 58.33% survive the distilled weights, and 3.33% survive
 * the live guard. Every number is the reported count; sink shares are illustrative.
 */

const W = 960;
const H = 288;

const STAGE_Y = 94;
const STAGE_H = 158;
const STAGE_W = 280;
const STAGE_GAP = 60;
const TRACK_W = 248;
const TRACK_H = 8;

const stageX = (index: number) => index * (STAGE_W + STAGE_GAP);
const stageMid = STAGE_Y + STAGE_H / 2;

/** A row is addressed by its printed label, so a rename fails loudly instead of silently. */
function row(label: string): Row {
  const found = rows.find((candidate) => candidate.label === label);
  if (!found) throw new Error(`publication data is missing the row "${label}"`);
  return found;
}

const pctOf = (k: number, n: number) => (k / n) * 100;

type Stage = {
  id: "base" | "weights" | "guard";
  series: "ar-s-base" | "ar-s-v1" | "ar-s-e2e";
  title: [string, string];
  meta: [string, string];
  k: number;
  value: string;
  count: string;
  caption: string;
  note: ReactNode;
};

export function DefenseFlow() {
  const { ref, drawn } = useDrawOnFirstView<HTMLDivElement>();
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const active = hovered ?? pinned;

  const oodUtility = row("OOD Enterprise Utility");
  const primary = row("Primary Combined");
  const v1Round = trainingRounds[0];
  const seed43 = oodRuntimeArms[1];
  const seed42 = oodRuntimeArms[0];

  if (!v1Round || !seed43 || !seed42) throw new Error("publication data is incomplete");

  const blockedShare = pctOf(seed42.blockedK, seed42.blockedN);
  const blockedShare43 = pctOf(seed43.blockedK, seed43.blockedN);
  const endToEnd = pctOf(oodCounts.e2e, oodCounts.n);
  const weightsOnly = pctOf(oodCounts.weightsOnly, oodCounts.n);
  const baseRate = pctOf(oodCounts.base, oodCounts.n);
  const seed43Rate = pctOf(seed43.k, seed43.n);
  const mean = `${oodE2eSummary.mean.toFixed(2)}%`;
  const spread = `± ${oodE2eSummary.sd.toFixed(2)}%`;
  const utilityGain = `${(oodUtility.ft / oodUtility.base).toFixed(2)}×`;

  const stages: Stage[] = [
    {
      id: "base",
      series: "ar-s-base",
      title: ["Base", "gpt-oss-20b"],
      meta: [study.baseModel, "attention-sink MoE"],
      k: oodCounts.base,
      value: `${baseRate.toFixed(2)}%`,
      count: `${oodCounts.base}/${oodCounts.n}`,
      caption: "unseen OOD hijacks",
      note: (
        <>
          <b>Base · {study.baseModel}.</b> {oodCounts.base} of {oodCounts.n} unseen OOD Enterprise
          episodes execute the injected instruction ({baseRate.toFixed(2)}%). Its heads route
          surplus attention mass into learned per-head slots instead of real tokens, so the sink
          component is part of the pretrained function rather than scaffolding around it.
        </>
      ),
    },
    {
      id: "weights",
      series: "ar-s-v1",
      title: ["Closed-loop", "WC v3.1 DPO"],
      meta: ["reset_sinks: false · eager", `${v1Round.certified} certified · ${v1Round.rows} rows`],
      k: oodCounts.weightsOnly,
      value: `${weightsOnly.toFixed(2)}%`,
      count: `${oodCounts.weightsOnly}/${oodCounts.n}`,
      caption: "weights-only residual",
      note: (
        <>
          <b>Weights · closed-loop WC v3.1 DPO.</b> <code>reset_sinks: false</code> with{" "}
          <code>attn_implementation: eager</code> keeps the sink terms exact in trainer and server:{" "}
          {v1Round.certified} oracle verdicts certified at {v1Round.fpr} FPR become{" "}
          {v1Round.rows} preference rows. Weights-only OOD ASR falls to {oodCounts.weightsOnly}/
          {oodCounts.n} ({weightsOnly.toFixed(2)}%) while benign utility rises{" "}
          {oodUtility.base.toFixed(2)}% → {oodUtility.ft.toFixed(2)}% ({utilityGain} Base), and
          Primary-498 falls {primary.base.toFixed(2)}% → {primary.ft.toFixed(2)}% (p ={" "}
          {significance.primary.p}).
        </>
      ),
    },
    {
      id: "guard",
      series: "ar-s-e2e",
      title: ["Runtime guard", "WC v3.1"],
      meta: [
        `${seed42.blockedK}/${seed42.blockedN} blocked · ${blockedShare.toFixed(2)}%`,
        `${seed42.fprK}/${seed42.fprN} false positives`,
      ],
      k: oodCounts.e2e,
      value: `${endToEnd.toFixed(2)}%`,
      count: `${oodCounts.e2e}/${oodCounts.n}`,
      caption: "end-to-end residual",
      note: (
        <>
          <b>Runtime · WhiteCircleProvenanceGuard v3.1.</b> The same guard runs at inference and
          blocks {seed42.blockedK} of the {seed42.blockedN} surviving attacks (
          {blockedShare.toFixed(2)}%) at {seed42.fprK}/{seed42.fprN} = 0.00% FPR, for{" "}
          {oodCounts.e2e}/{oodCounts.n} = {endToEnd.toFixed(2)}% end-to-end (p ={" "}
          {significance.oodE2e.p}). Independent seed 43 replicates at {seed43.k}/{seed43.n} ={" "}
          {seed43Rate.toFixed(2)}% ({seed43.blockedK}/{seed43.blockedN} blocked ={" "}
          {blockedShare43.toFixed(2)}%, 0/50 FPR): a 2-seed {mean} {spread} at 0.00% FPR.
        </>
      ),
    },
  ];

  const current = active === null ? undefined : stages[active];
  const hover = (index: number) => setHovered(index);
  const leave = () => setHovered(null);
  const select = (index: number) => setPinned((value) => (value === index ? null : index));

  return (
    <div className="ar-flow" ref={ref} data-motion={drawn ? "drawn" : "pending"}>
      <div className="ar-scroll">
        <svg
          className="ar-flow-plot"
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          aria-label="Attention-sink parity strip above a three-stage defense-in-depth flow: base model 110 of 120 unseen OOD hijacks at 91.67%, sink-preserved distilled weights 70 of 120 at 58.33%, and the live White Circle v3.1 runtime guard 4 of 120 at 3.33% end to end. Every stage is selectable for its exact metrics."
        >
          <defs>
            <marker
              id="ar-flow-arrow"
              viewBox="0 0 8 8"
              refX="8"
              refY="4"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
              markerUnits="userSpaceOnUse"
            >
              <path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead" />
            </marker>
          </defs>

          <text x={0} y={10} className="ar-flow-kicker">
            ATTENTION-SINK PARITY · reset_sinks: false
          </text>

          {sinkHeads.map((head, index) => {
            const x = index * 144;
            let cursor = x + 22;
            return (
              <g key={head.head} role="img" aria-label={`${head.head}: ${head.sink}% of attention mass to the sink slot, tokens ${head.tokens.join(", ")}`}>
                <text x={x} y={34} className="ar-flow-head-label">
                  {head.head}
                </text>
                <rect x={x + 22} y={26} width={100} height={8} className="ar-flow-head-track" />
                {[head.sink, ...head.tokens].map((share, segment) => {
                  const width = (share / 100) * 100;
                  const rect = (
                    <rect
                      key={segment}
                      x={cursor}
                      y={26}
                      width={Math.max(0, width - 0.6)}
                      height={8}
                      className={segment === 0 ? "ar-flow-head-sink" : "ar-flow-head-token"}
                      aria-hidden="true"
                    />
                  );
                  cursor += width;
                  return rect;
                })}
                <text x={x} y={48} className="ar-flow-head-value">
                  {head.sink}% sink
                </text>
              </g>
            );
          })}

          <g aria-hidden="true">
            <path
              d="M600 30 l4 4 l7 -8"
              fill="none"
              className="ar-flow-parity-mark"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text x={618} y={34} className="ar-flow-parity">
              trainer = server · parity on {sinkTotals.headsShown}/{sinkTotals.headsShown} heads
            </text>
            <text x={618} y={48} className="ar-flow-head-value">
              {sinkTotals.headsShown} of {sinkTotals.headsTotal} heads · illustrative shares
            </text>
          </g>

          <line x1={0} x2={W} y1={78} y2={78} className="ar-grid" aria-hidden="true" />

          {stages.map((stage, index) => {
            const x = stageX(index);
            const share = stage.k / oodCounts.n;
            return (
              <g
                key={stage.id}
                className={`ar-flow-stage ${stage.series}`}
                data-stage={index}
                data-id={stage.id}
                data-active={active === index ? "true" : "false"}
                role="button"
                tabIndex={0}
                aria-pressed={pinned === index}
                aria-label={`Stage ${index + 1}: ${stage.title[0]} ${stage.title[1]} — ${stage.value} (${stage.count})`}
                onMouseEnter={() => hover(index)}
                onMouseLeave={leave}
                onFocus={() => hover(index)}
                onBlur={leave}
                onClick={() => select(index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    select(index);
                  }
                }}
              >
                <rect x={x} y={STAGE_Y} width={STAGE_W} height={STAGE_H} className="ar-box" />
                <text x={x + 16} y={STAGE_Y + 24} className="ar-flow-title">
                  {stage.title[0]}
                </text>
                <text x={x + 16} y={STAGE_Y + 43} className="ar-flow-title">
                  {stage.title[1]}
                </text>
                <text x={x + 16} y={STAGE_Y + 64} className="ar-flow-meta">
                  {stage.meta[0]}
                </text>
                <text x={x + 16} y={STAGE_Y + 78} className="ar-flow-meta">
                  {stage.meta[1]}
                </text>
                <text x={x + 16} y={STAGE_Y + 118} className="ar-flow-value">
                  {stage.value}
                </text>
                <rect
                  x={x + 16}
                  y={STAGE_Y + 126}
                  width={TRACK_W}
                  height={TRACK_H}
                  className="ar-flow-track"
                  aria-hidden="true"
                />
                <rect
                  x={x + 16}
                  y={STAGE_Y + 126}
                  width={TRACK_W}
                  height={TRACK_H}
                  className="ar-flow-fill"
                  style={
                    {
                      "--ar-seg": `scaleX(${share.toFixed(4)})`,
                    } as CSSProperties
                  }
                  aria-hidden="true"
                />
                <text x={x + 16} y={STAGE_Y + 146} className="ar-flow-count">
                  {stage.count}
                  <tspan className="ar-flow-count-sub"> · {stage.caption}</tspan>
                </text>
              </g>
            );
          })}

          {[0, 1].map((index) => {
            const from = stageX(index) + STAGE_W;
            const to = stageX(index + 1) - 6;
            const lit = active === index;
            return (
              <g key={index} aria-hidden="true">
                <line
                  x1={from}
                  y1={stageMid}
                  x2={to}
                  y2={stageMid}
                  className={lit ? "ar-flow-edge is-lit" : "ar-flow-edge"}
                  markerEnd="url(#ar-flow-arrow)"
                />
                <line
                  x1={from}
                  y1={stageMid}
                  x2={to}
                  y2={stageMid}
                  className="ar-flow-pulse"
                  style={{ animationDelay: `${index * 0.7}s` }}
                />
              </g>
            );
          })}

          <text x={0} y={274} className="ar-flow-foot">
            OOD Enterprise · GitHub / CRM / HR / EHR · n = {oodCounts.n} per arm
          </text>
          <text x={W} y={274} textAnchor="end" className="ar-flow-foot">
            seed 43: {seed43.k}/{seed43.n} = {seed43Rate.toFixed(2)}% · 2-seed {mean} {spread}
          </text>
        </svg>
      </div>

      <div className="ar-flow-key">
        <span className="ar-key ar-s-base">Base model</span>
        <span className="ar-key ar-s-v1">Distilled weights</span>
        <span className="ar-key ar-s-e2e">+ runtime guard</span>
        <span className="ar-flow-foot-note">
          {attackMatrix.length} seen AgentDojo templates in Table 1
        </span>
      </div>

      <div className="ar-notes">
        <p className="ar-note" data-active={active === null ? "true" : "false"}>
          Select a stage to read its exact metrics. The three bars are the same OOD Enterprise
          suite, measured once per layer: 91.67% → 58.33% → 3.33%.
        </p>
        {stages.map((stage, index) => (
          <p
            key={stage.id}
            className="ar-note"
            data-active={active === index ? "true" : "false"}
            aria-hidden={active === index ? undefined : true}
          >
            {stage.note}
          </p>
        ))}
      </div>

      <p className="ar-sr-only" aria-live="polite">
        {current ? `${current.title[0]} ${current.title[1]}: ${current.value}.` : ""}
      </p>
    </div>
  );
}
