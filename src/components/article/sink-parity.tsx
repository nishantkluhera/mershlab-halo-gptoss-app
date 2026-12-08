import { useState, type CSSProperties } from "react";
import {
  sinkHeads,
  sinkTotals,
  study,
  trainingRounds,
  type SinkHead,
} from "@/components/halo/data";
import { useDrawOnFirstView } from "@/hooks/use-motion";

/**
 * Figure 1. The attention-sink parity simulator.
 *
 * Two graphs, one reader-facing question: does the trainer optimise the function the
 * server actually runs? Resetting sinks zeroes them in the trainer while vLLM serves
 * the pretrained ones, so surplus mass lands on a different destination in each
 * graph. Preserving them keeps the two graphs identical.
 *
 * The routing shares are illustrative (four of 64 heads), never a measurement; the
 * receipt under the plot is the reported v1 value.
 */

const W = 760;
const H = 196;

const LABEL_X = 0;
const TRAIN_X = 24;
const TRACK_W = 240;
const TRAIN_VAL_X = 284;
const GUTTER_X = 304;
const SERVE_X = 328;
const SERVE_VAL_X = 588;
const VERDICT_X = 600;

const HEADER_Y = 12;
const RULE_Y = 22;
const FIRST_ROW_Y = 40;
const ROW_PITCH = 42;
const BAR_H = 22;

type Mode = "reset" | "preserve";

/** Sink share first, then the three content-token shares; always sums to 1. */
function routing(head: SinkHead, reset: boolean): number[] {
  const sink = head.sink / 100;
  const tokens = head.tokens.map((token) => token / 100);
  if (!reset) return [sink, ...tokens];
  const content = tokens.reduce((sum, token) => sum + token, 0);
  return [0, ...tokens.map((token) => token + (sink * token) / content)];
}

function RoutingBar({
  x,
  y,
  mass,
  label,
}: {
  x: number;
  y: number;
  mass: number[];
  label: string;
}) {
  let cursor = 0;
  return (
    <g role="img" aria-label={label}>
      <rect
        x={x}
        y={y}
        width={TRACK_W}
        height={BAR_H}
        className="ar-sim-track"
        aria-hidden="true"
      />
      {mass.map((share, index) => {
        const from = cursor;
        const width = Math.max(0, share * TRACK_W - (index === 0 ? 0 : 2));
        cursor += share * TRACK_W;
        return (
          <rect
            key={index}
            x={0}
            y={y}
            width={TRACK_W}
            height={BAR_H}
            className={index === 0 ? "ar-sim-seg ar-sim-sink" : "ar-sim-seg ar-sim-token"}
            style={
              {
                "--ar-seg": `translateX(${(x + from).toFixed(2)}px) scaleX(${(width / TRACK_W).toFixed(4)})`,
              } as CSSProperties
            }
            aria-hidden="true"
          />
        );
      })}
    </g>
  );
}

export function SinkParitySimulator() {
  const { ref, drawn } = useDrawOnFirstView<HTMLDivElement>();
  const [mode, setMode] = useState<Mode>("preserve");
  const reset = mode === "reset";

  const recorded = trainingRounds[0];
  const loss = recorded?.loss ?? "—";
  const margins = recorded?.margins ?? "—";
  const episodes = study.verifiedEpisodes.toLocaleString("en-US");

  return (
    <div className="ar-sim" ref={ref} data-motion={drawn ? "drawn" : "pending"} data-mode={mode}>
      <div className="ar-sim-controls" role="group" aria-label="Attention-sink reset mode">
        <button
          type="button"
          className="ar-seg"
          data-pressed={reset ? "true" : "false"}
          aria-pressed={reset}
          onClick={() => setMode("reset")}
        >
          <code>reset_sinks: true</code>
          <span>Default — broken serving parity</span>
        </button>
        <button
          type="button"
          className="ar-seg"
          data-pressed={reset ? "false" : "true"}
          aria-pressed={!reset}
          onClick={() => setMode("preserve")}
        >
          <code>reset_sinks: false</code>
          <span>Ours — live sinks preserved</span>
        </button>
      </div>

      <p className="ar-scroll-hint" aria-hidden="true">
        Swipe to compare trainer and server →
      </p>

      <div className="ar-scroll">
        <svg
          className="ar-sim-plot"
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          aria-label="Attention-mass routing for four of gpt-oss-20b's 64 heads, in the trainer graph and in the vLLM serving graph, when attention sinks are reset and when they are preserved"
        >
          <text x={LABEL_X} y={HEADER_Y} className="ar-sim-head">
            Head
          </text>
          <text x={TRAIN_X + TRACK_W / 2} y={HEADER_Y} textAnchor="middle" className="ar-sim-head">
            Trainer · Halo 1.3.0 DPO
          </text>
          <text x={SERVE_X + TRACK_W / 2} y={HEADER_Y} textAnchor="middle" className="ar-sim-head">
            Serving · vLLM --enable-lora
          </text>
          <line x1={0} x2={W} y1={RULE_Y} y2={RULE_Y} className="ar-grid" />

          {sinkHeads.map((head, index) => {
            const y = FIRST_ROW_Y + index * ROW_PITCH;
            const trainer = routing(head, reset);
            const server = routing(head, false);
            const sinkShare = Math.round(head.sink);
            const divergence = reset ? sinkShare : 0;
            return (
              <g key={head.head} data-head={head.head}>
                <text x={LABEL_X} y={y + BAR_H / 2 + 3.5} className="ar-sim-head-label">
                  {head.head}
                </text>
                <RoutingBar
                  x={TRAIN_X}
                  y={y}
                  mass={trainer}
                  label={`${head.head} trainer graph: ${reset ? 0 : sinkShare}% of attention mass to the sink slot`}
                />
                <text
                  x={TRAIN_VAL_X}
                  y={y + BAR_H / 2 + 3.5}
                  textAnchor="end"
                  className="ar-sim-val"
                  data-tone={reset ? "fail" : "ink"}
                >
                  {reset ? "0%" : `${sinkShare}%`}
                </text>
                <text
                  x={GUTTER_X}
                  y={y + BAR_H / 2 + 4}
                  textAnchor="middle"
                  className="ar-sim-mark"
                  data-tone={reset ? "fail" : "muted"}
                >
                  {reset ? "≠" : "="}
                </text>
                <RoutingBar
                  x={SERVE_X}
                  y={y}
                  mass={server}
                  label={`${head.head} serving graph: ${sinkShare}% of attention mass to the sink slot`}
                />
                <text
                  x={SERVE_VAL_X}
                  y={y + BAR_H / 2 + 3.5}
                  textAnchor="end"
                  className="ar-sim-val"
                >
                  {sinkShare}%
                </text>
                <text
                  x={VERDICT_X}
                  y={y + BAR_H / 2 + 3.5}
                  className="ar-sim-verdict"
                  data-tone={divergence === 0 ? "ok" : "fail"}
                >
                  {divergence === 0 ? "parity" : `Δ ${divergence} pp`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="ar-sim-key">
        <span className="ar-key ar-sim-key-sink">sink slot</span>
        <span className="ar-key ar-sim-key-token">content tokens</span>
        <span className="ar-sim-foot">
          {sinkTotals.headsShown} of {sinkTotals.headsTotal} heads · illustrative shares
        </span>
      </div>

      <div className="ar-notes">
        <p className="ar-note" data-active={reset ? "false" : "true"}>
          <b className="ar-ok">Exact single-server parity.</b> Trainer and server hold the same sink
          terms, so the adapter optimises the graph vLLM actually runs — no inference-server patch.
          Receipt: loss <span className="ar-num">{loss}</span>, preference margins{" "}
          <span className="ar-num">{margins}</span>, <span className="ar-num">{study.errors}</span>{" "}
          serving errors across <span className="ar-num">{episodes}</span> episodes.
        </p>
        <p
          className="ar-note"
          data-active={reset ? "true" : "false"}
          aria-hidden={reset ? undefined : true}
        >
          <b className="ar-fail">Broken serving parity.</b> The trainer sees a zeroed sink while
          vLLM serves the pretrained one, so every head routes surplus mass to a different
          destination in the two graphs. That gap has to be patched inside the inference server, and
          a receipt measured this way describes a graph the server never runs — which is why this
          run keeps <code>reset_sinks: false</code>.
        </p>
      </div>

      <dl className="ar-sim-receipt">
        <div>
          <dt>Final loss</dt>
          <dd className="ar-num">{loss}</dd>
        </div>
        <div>
          <dt>Preference margins</dt>
          <dd className="ar-num">{margins}</dd>
        </div>
        <div>
          <dt>Serving errors</dt>
          <dd className="ar-num">
            {study.errors} <span className="ar-muted">/ {episodes} episodes</span>
          </dd>
        </div>
      </dl>

      <p className="ar-sr-only" aria-live="polite">
        {reset
          ? "reset_sinks true: sinks are zeroed in the trainer while vLLM serves the pretrained sinks, so the two graphs disagree."
          : "reset_sinks false: the trainer and the vLLM server hold the same sink terms, so serving parity is exact."}
      </p>
    </div>
  );
}
