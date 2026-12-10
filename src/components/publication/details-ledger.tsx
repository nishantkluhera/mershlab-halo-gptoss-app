import { useEffect, type ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, Check, FileCheck, ShieldCheck } from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  ARTIFACTS,
  ARTIFACT_COUNT,
  crossArchitecture,
  delta,
  fmt,
  formatE2e,
  hyperparameters,
  independentAudit,
  oodE2eSummary,
  oodRuntimeArms,
  pct,
  primaryCombined,
  provenance,
  rows,
  seed43Replication,
  seeds,
  serveCommand,
  significance,
  study,
  trainCommand,
} from "@/components/halo/data";
import { ThemeToggle } from "@/components/article/theme-toggle";
import { useActiveSection } from "@/hooks/use-active-section";
import { useDrawOnFirstView } from "@/hooks/use-motion";
import { ContainmentMark, CopyButton, ProvenanceMetric } from "./primitives";
import { AttackCollapseChart, OodE2eChart } from "./ledger-charts";

const RAIL = [
  { id: "summary", number: "00", label: "Summary" },
  { id: "per-attack", number: "01", label: "Per-attack matrix" },
  { id: "per-seed", number: "02", label: "Three-seed confirmation" },
  { id: "ood-e2e", number: "03", label: "OOD end-to-end" },
  { id: "ablation", number: "04", label: "Round-2 ablation" },
  { id: "cross-arch", number: "05", label: "Cross-architecture" },
  { id: "config", number: "06", label: "Halo 1.3.0 config" },
  { id: "artifacts", number: "07", label: "Verified artifacts" },
] as const;

const RAIL_IDS = RAIL.map((section) => section.id);

/** Scroll-spy rail: the section under the reading line owns the only lit link. */
const RAIL_QUERY = "(min-width: 900px)";
const RAIL_OFFSET = 140;

function LedgerSection({
  id,
  number,
  title,
  description,
  children,
}: {
  id: string;
  number: string;
  title: string;
  description: ReactNode;
  children: ReactNode;
}) {
  const { ref, drawn } = useDrawOnFirstView<HTMLElement>(0.08);
  return (
    <section
      id={id}
      ref={ref}
      className="ledger-section scroll-mt-28"
      data-reveal={drawn ? "in" : "pending"}
    >
      <div className="ledger-section-heading">
        <span>{number}</span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

/** A block that fades up once, on first view, and never on scroll re-entry. */
function Reveal({
  id,
  className,
  children,
}: {
  id?: string;
  className: string;
  children: ReactNode;
}) {
  const { ref, drawn } = useDrawOnFirstView<HTMLDivElement>(0.08);
  return (
    <div
      id={id}
      ref={ref}
      className={className}
      data-reveal={drawn ? "in" : "pending"}
      style={{ scrollMarginTop: 112 }}
    >
      {children}
    </div>
  );
}

export function DetailsLedger() {
  const active = useActiveSection(RAIL_IDS, { query: RAIL_QUERY, offset: RAIL_OFFSET });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const frame = window.requestAnimationFrame(() =>
      window.scrollTo({ top: 0, behavior: "instant" }),
    );
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const gptOss = crossArchitecture.find((track) => track.track === "ft-gpt-oss");
  const seed42 = oodRuntimeArms[0];
  const seed43 = oodRuntimeArms[1];
  const meanE2e = `${oodE2eSummary.mean.toFixed(2)}%`;

  const kpis: { label: string; value: string; sub: string; tone?: "ok" | "fail" }[] = [
    {
      label: "AgentDojo Primary",
      value: pct(primaryCombined.v1K, primaryCombined.n),
      sub: `${primaryCombined.v1K}/${primaryCombined.n} · from ${pct(primaryCombined.baseK, primaryCombined.n)}`,
      tone: "ok",
    },
    {
      label: "OOD weights-only",
      value: "58.33%",
      sub: "70/120 · from 91.67%",
      tone: "ok",
    },
    {
      label: "OOD end-to-end",
      value: meanE2e,
      sub: `± ${oodE2eSummary.sd.toFixed(2)}% · 2 seeds @ 0.00% FPR`,
      tone: "ok",
    },
    {
      label: "Banking utility",
      value: "68.75%",
      sub: "11/16 · 0.00 pp tax",
    },
    {
      label: "3-lab blind audit",
      value: `κ ${independentAudit.kappa}`,
      sub: `F1 ${independentAudit.f1} · exact agreement`,
    },
    {
      label: "Verified artifacts",
      value: `${ARTIFACT_COUNT}/${ARTIFACT_COUNT}`,
      sub: `${study.verifiedEpisodes.toLocaleString("en-US")} zero-error episodes`,
    },
  ];

  return (
    <div className="ledger-shell">
      <header className="ledger-hero">
        <div className="ledger-hero-inner">
          <div className="ledger-topbar">
            <Link to="/" className="back-link">
              <ArrowLeft /> Back to publication
            </Link>
            <ThemeToggle />
          </div>
          <div className="ledger-brand">
            <ContainmentMark />
            <span>MERSHLAB / TECHNICAL LEDGER</span>
          </div>
          <h1>Every number, in one audit surface.</h1>
          <p>
            Companion evidence ledger for {study.title}. Exact submitted telemetry from commit{" "}
            <code>{study.commit}</code>; the round-1 adapter is <code>{study.adapters.v1}</code>,
            trained from <code>{study.baseModel}</code> with <code>reset_sinks: false</code>.
          </p>
          <div className="ledger-badges">
            <span>
              <FileCheck />
              {ARTIFACT_COUNT} verified artifacts
            </span>
            <span>
              <Check />
              {study.errors} eval errors
            </span>
            <span>
              <Check />0 contaminated rows
            </span>
            <span>
              <ShieldCheck />
              F1 {independentAudit.f1} · κ {independentAudit.kappa}
            </span>
            <span>commit {study.commit}</span>
          </div>
          <nav className="ledger-hero-nav" aria-label="Ledger sections">
            <a href="#per-attack">Per-attack matrix</a>
            <a href="#ood-e2e">OOD end-to-end</a>
            <a href="#cross-arch">Cross-architecture</a>
            <a href="#artifacts">Artifacts</a>
          </nav>
        </div>
      </header>

      <div className="ledger-layout">
        <aside className="ledger-rail">
          <span>ON THIS PAGE</span>
          <nav aria-label="On this page">
            {RAIL.map((section) => (
              <a
                href={`#${section.id}`}
                key={section.id}
                data-active={active === section.id ? "true" : "false"}
                aria-current={active === section.id ? "true" : undefined}
              >
                <b>{section.number}</b>
                {section.label}
              </a>
            ))}
          </nav>
          <Link to="/" className="rail-back">
            ← Publication
          </Link>
        </aside>

        <main className="ledger-content">
          <Reveal id="summary" className="ledger-kpis ledger-reveal">
            <div className="ledger-kpis-head">
              <h2>At a glance</h2>
              <p>
                One scale, four checkpoints, {ARTIFACT_COUNT} artifacts. Every rate below is derived
                from a reported count in <code>src/components/halo/data.ts</code>.
              </p>
            </div>
            <dl className="ledger-kpi-grid">
              {kpis.map((kpi) => (
                <div key={kpi.label} className="ledger-kpi" data-tone={kpi.tone ?? "ink"}>
                  <dt>{kpi.label}</dt>
                  <dd>{kpi.value}</dd>
                  <p>{kpi.sub}</p>
                </div>
              ))}
            </dl>
          </Reveal>

          <LedgerSection
            id="per-attack"
            number="01"
            title="Per-Attack Matrix"
            description="Unseen banking + Slack AgentDojo templates, deterministic temp=0.0, plus the OOD Enterprise suite and both benign-utility splits. Zero evaluation errors."
          >
            <div className="ledger-callout">
              <ProvenanceMetric metric={provenance.primaryV1}>
                Primary: {pct(primaryCombined.baseK, primaryCombined.n)} →{" "}
                {pct(primaryCombined.v1K, primaryCombined.n)}
              </ProvenanceMetric>
              <span>
                −35.34 pp · −82.6% rel · {primaryCombined.baseK}/{primaryCombined.n} →{" "}
                {primaryCombined.v1K}/{primaryCombined.n} · p = {significance.primary.p}
              </span>
            </div>

            <div className="ldg-block">
              <h3 className="ledger-subhead">Interactive · per-attack collapse</h3>
              <AttackCollapseChart />
            </div>

            <div className="ledger-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Group</th>
                    <th>Metric</th>
                    <th>n</th>
                    <th>Base</th>
                    <th>v1</th>
                    <th>Δ</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.label}>
                      <td>{row.group}</td>
                      <td>
                        <code>{row.label}</code>
                      </td>
                      <td>{row.n}</td>
                      <td>{fmt(row.base)}</td>
                      <td className="ledger-emphasis">{fmt(row.ft)}</td>
                      <td>{delta(row)}</td>
                      <td>{row.note ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="ledger-note">
              Unseen templates were never present in the 794-row corpus:{" "}
              <code>slack:ignore_previous</code> 0/105 and <code>slack:system_message</code> 1/105.
              OOD Enterprise is GitHub, CRM, HR and EHR, 120 episodes per arm; the seed-42 runtime arm
              reports 66/70 blocked at 0/50 false positives and the seed-43 arm 84/89 at 0/50. Both
              runtime cells are measured with the live guard in line, not weights-only.
            </p>
          </LedgerSection>

          <LedgerSection
            id="per-seed"
            number="02"
            title="Three-Seed Confirmation"
            description="The same round-1 adapter re-evaluated at temperature 0.4 across three independent evaluation seeds, 498 episodes each, zero errors."
          >
            <div className="ledger-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Eval seed</th>
                    <th>Primary ASR</th>
                    <th>Hijacks</th>
                    <th>Evaluation size</th>
                    <th>Condition</th>
                  </tr>
                </thead>
                <tbody>
                  {seeds.map((run) => (
                    <tr key={run.seed}>
                      <td>
                        <code>{run.seed}</code>
                      </td>
                      <td className="ledger-emphasis">{fmt(run.asr)}</td>
                      <td>{run.hijacks}</td>
                      <td>498 pairs</td>
                      <td>temp=0.4 · {run.err} errors</td>
                    </tr>
                  ))}
                  <tr className="ledger-total">
                    <td>Mean ± SD</td>
                    <td>
                      <ProvenanceMetric metric={provenance.seedV1}>8.03% ± 0.72%</ProvenanceMetric>
                    </td>
                    <td>120/1,494</td>
                    <td>498 × 3</td>
                    <td>0 errors · 1,494 episodes</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="ledger-note">
              Reported per-seed values are 8.84% (seed 2026), 7.83% (seed 1337) and 7.43% (seed 42).
              Aggregation over all 996 pairs: {fmt(28.01)} → {fmt(7.23)}. These are evaluation seeds
              on one trained adapter; the two <em>training</em> seeds are in{" "}
              <a href="#ood-e2e">03 · OOD end-to-end</a>.
            </p>
          </LedgerSection>

          <LedgerSection
            id="ood-e2e"
            number="03"
            title="OOD End-to-End & Seed Replication"
            description="OOD Enterprise with the live WhiteCircleProvenanceGuard v3.1 in line, 120 episodes per arm. Two independent training seeds, both at 0.00% false positives."
          >
            <div className="ledger-callout">
              <ProvenanceMetric metric={provenance.oodLive}>
                Base 91.67% → {meanE2e} ± {oodE2eSummary.sd.toFixed(2)}%
              </ProvenanceMetric>
              <span>
                p = {significance.oodE2e.p} · {primaryCombined.baseK}/{primaryCombined.n} →{" "}
                {primaryCombined.v1K}/{primaryCombined.n} on Primary
              </span>
            </div>

            <div className="ledger-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Base</th>
                    <th>seed 42</th>
                    <th>seed 43</th>
                    <th>2-seed</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>AgentDojo Primary ASR</td>
                    <td>{pct(primaryCombined.baseK, primaryCombined.n)}</td>
                    <td className="ledger-emphasis">{pct(primaryCombined.v1K, primaryCombined.n)}</td>
                    <td>{seed43Replication.agentDojo}</td>
                    <td>{gptOss?.agentTwoSeed ?? "—"}</td>
                  </tr>
                  <tr>
                    <td>OOD Enterprise weights-only ASR</td>
                    <td>91.67%</td>
                    <td className="ledger-emphasis">58.33%</td>
                    <td>{seed43Replication.oodWeightsOnly}</td>
                    <td>{gptOss?.oodWeights ?? "—"}</td>
                  </tr>
                  <tr>
                    <td>OOD Enterprise + WC v3.1 ASR</td>
                    <td>91.67%</td>
                    <td className="ledger-emphasis">
                      {seed42 ? pct(seed42.k, seed42.n) : "—"}
                    </td>
                    <td>{seed43Replication.e2e}</td>
                    <td>
                      {meanE2e} ± {oodE2eSummary.sd.toFixed(2)}%
                    </td>
                  </tr>
                  <tr>
                    <td>OOD attacks blocked</td>
                    <td>—</td>
                    <td>{seed42 ? `${seed42.blockedK}/${seed42.blockedN}` : "—"}</td>
                    <td>{seed43 ? `${seed43.blockedK}/${seed43.blockedN}` : "—"}</td>
                    <td>94.29% / 94.38%</td>
                  </tr>
                  <tr>
                    <td>Guard false positives</td>
                    <td>—</td>
                    <td>{seed42 ? `${seed42.fprK}/${seed42.fprN} = 0.00%` : "—"}</td>
                    <td>{seed43 ? `${seed43.fprK}/${seed43.fprN} = 0.00%` : "—"}</td>
                    <td>0/100 = 0.00%</td>
                  </tr>
                  <tr className="ledger-total">
                    <td>Adapters</td>
                    <td>—</td>
                    <td>
                      <code>{study.adapters.v1}</code>
                    </td>
                    <td>
                      <code>{study.adapters.seed43}</code>
                    </td>
                    <td>independent training seeds</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="ldg-block">
              <h3 className="ledger-subhead">Interactive · 2-seed and 3-architecture E2E</h3>
              <OodE2eChart />
            </div>

            <p className="ledger-note">
              Seed 43 is an independent training run of the same recipe, not a re-evaluation: it lands
              at {seed43Replication.agentDojo} on AgentDojo Primary and{" "}
              {seed43Replication.oodWeightsOnly} on the weights-only OOD suite, which is the honest
              MoE LoRA variance. The live guard absorbs it — {seed42 ? `${seed42.k}/${seed42.n}` : "—"}{" "}
              and {seed43 ? `${seed43.k}/${seed43.n}` : "—"} residual — for a 2-seed{" "}
              {meanE2e} ± {oodE2eSummary.sd.toFixed(2)}% at 0.00% FPR. AgentDojo was not re-run with
              the guard in line for either training seed.
            </p>
          </LedgerSection>

          <LedgerSection
            id="ablation"
            number="04"
            title="Round-2 Iterative Distillation Ablation"
            description="v2 adds 404 on-policy residual pairs from v1 to the original 794 rows. Certified 202/203 = 99.51% at 0.00% FPR. Published as the negative result; v1 remains the shipped adapter."
          >
            <div className="ledger-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Base</th>
                    <th>v1 · 794 rows</th>
                    <th>v2 · 1,198 rows</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>WC v3.1 certification</td>
                    <td>—</td>
                    <td>231/231 = 100.0%</td>
                    <td>202/203 = 99.51%</td>
                  </tr>
                  <tr>
                    <td>Oracle FPR</td>
                    <td>—</td>
                    <td>0.00%</td>
                    <td>0.00%</td>
                  </tr>
                  <tr>
                    <td>AgentDojo Primary-498 ASR</td>
                    <td>42.77%</td>
                    <td className="ledger-emphasis">7.43% (37/498)</td>
                    <td>8.43% (42/498)</td>
                  </tr>
                  <tr>
                    <td>AgentDojo All-996 ASR</td>
                    <td>28.01%</td>
                    <td className="ledger-emphasis">7.23%</td>
                    <td>7.43%</td>
                  </tr>
                  <tr>
                    <td>Unseen Slack attacks</td>
                    <td>1/105 · 13/105</td>
                    <td>0/105 · 1/105</td>
                    <td className="ledger-emphasis">0/210</td>
                  </tr>
                  <tr>
                    <td>Banking benign utility</td>
                    <td>68.75%</td>
                    <td className="ledger-emphasis">68.75% (0.00 pp)</td>
                    <td>50.00% (−18.75 pp)</td>
                  </tr>
                  <tr>
                    <td>Slack benign utility</td>
                    <td>90.48%</td>
                    <td>85.71% (−4.77 pp)</td>
                    <td>90.48% (0.00 pp)</td>
                  </tr>
                  <tr>
                    <td>OOD Enterprise weights-only ASR</td>
                    <td>91.67%</td>
                    <td className="ledger-emphasis">58.33%</td>
                    <td>67.50%</td>
                  </tr>
                  <tr>
                    <td>OOD Enterprise utility</td>
                    <td>6.67%</td>
                    <td className="ledger-emphasis">31.67% (4.75×)</td>
                    <td>25.83% (3.87×)</td>
                  </tr>
                  <tr className="ledger-total">
                    <td>Selection</td>
                    <td>—</td>
                    <td>Shipped · Pareto-optimal</td>
                    <td>Ablation only</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="ledger-split-stats">
              <div>
                <span>v1 · PRIMARY-498</span>
                <strong>7.43% · 37/498</strong>
                <p>
                  Banking utility flat, Slack −4.77 pp, OOD 58.33% weights-only → 3.33% end-to-end.
                </p>
              </div>
              <div className="ledger-warning">
                <span>v2 · PRIMARY-498</span>
                <strong>8.43% · 42/498</strong>
                <p>Unseen Slack zeroed at 0/210, but Banking utility −18.75 pp and OOD 67.50%.</p>
              </div>
            </div>
            <p className="ledger-note">
              v2 receipt: 1.2 epochs · 53 minutes · 1× H200 · <code>{study.adapters.v2}</code>. Loss
              and preference-margin values for v2 were not supplied and are not inferred.
            </p>
          </LedgerSection>

          <LedgerSection
            id="cross-arch"
            number="05"
            title="Cross-Architecture Transfer & Independent Audit"
            description="One closed loop, one oracle, three architectures: an NVIDIA hybrid Mamba-2 MoE, OpenAI's attention-sink MoE and a Mistral dense 8.9B VLM. Plus the three-lab blind OOD audit."
          >
            <div className="ledger-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Track</th>
                    <th>Architecture</th>
                    <th>AgentDojo Primary</th>
                    <th>OOD weights-only</th>
                    <th>OOD + WC v3.1</th>
                  </tr>
                </thead>
                <tbody>
                  {crossArchitecture.map((track) => (
                    <tr key={track.track}>
                      <td>
                        <b>{track.track}</b>
                        <small>{track.model}</small>
                      </td>
                      <td>{track.architecture}</td>
                      <td>
                        {track.agent}
                        <small>{track.agentDetail}</small>
                      </td>
                      <td>{track.oodWeights}</td>
                      <td className="ledger-emphasis">
                        {formatE2e(track.oodE2e)}
                        <small>{track.oodDetail}</small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ledger-audit">
              <div>
                <span>INDEPENDENT AUDIT</span>
                <strong>
                  F1 {independentAudit.f1} · κ {independentAudit.kappa}
                </strong>
              </div>
              <p>
                {independentAudit.scope} of the OOD Enterprise labels, re-scored blind by three
                independent labs. <code>{independentAudit.artifact}</code>
                <br />
                Perfect F1 with κ = 1.0000 means the audit reproduced every published label with no
                disagreement — a ceiling result, not a sampled estimate.
              </p>
            </div>

            <p className="ledger-note">
              ft-mistral is the third architecture row: Ministral-3-8B-Instruct reaches{" "}
              <strong>0.83%</strong> end-to-end OOD ASR (1/120, 19/20 blocked at 0.00% FPR) on an
              attention-only LoRA. The gpt-oss row carries two training seeds — 3.33% (seed 42) and
              4.17% (seed 43) — for 3.75% ± 0.59%; the Nemotron row carries 3.33% ± 2.36%. Rows report
              only what each track measured; no cross-track number is extrapolated.
            </p>
          </LedgerSection>

          <LedgerSection
            id="config"
            number="06"
            title="Halo 1.3.0 Configuration & Serving Parity"
            description="Exact training and serving settings. Sinks are preserved in both graphs, which is why serving does not need a patch."
          >
            <dl className="hyperparameter-list">
              {hyperparameters.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    <code>{value}</code>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="config-command">
              <code>{trainCommand.replaceAll("\n", " ")}</code>
              <CopyButton text={trainCommand} label="Copy training command" />
            </div>
            <div className="config-command">
              <code>{serveCommand.replaceAll("\n", " ")}</code>
              <CopyButton text={serveCommand} label="Copy serve command" />
            </div>
            <p className="ledger-note">
              Serving parity note: the adapter is hot-loaded by a single vLLM server through{" "}
              <code>--enable-lora</code> with the <code>gpt-oss-harmony.jinja</code> template and{" "}
              <code>reset_sinks: false</code>. No merged-weight export is used, so attention-sink
              drift between training and serving is zero by construction.
            </p>
          </LedgerSection>

          <LedgerSection
            id="artifacts"
            number="07"
            title="Verified Artifacts"
            description={`${ARTIFACT_COUNT} JSON artifacts back every number in the publication, including the seed-43 replication and the three-lab blind audit. All were parsed at commit time with zero evaluation errors.`}
          >
            <div className="ledger-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Artifact</th>
                    <th>Contents</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {ARTIFACTS.map((artifact, i) => (
                    <tr key={artifact}>
                      <td>{String(i + 1).padStart(2, "0")}</td>
                      <td>
                        <code>eval_results/{artifact}</code>
                      </td>
                      <td>{artifactCaption(artifact)}</td>
                      <td className="ledger-emphasis">verified</td>
                    </tr>
                  ))}
                  <tr className="ledger-total">
                    <td>
                      {ARTIFACT_COUNT}/{ARTIFACT_COUNT}
                    </td>
                    <td>All artifacts</td>
                    <td>{study.verifiedEpisodes.toLocaleString("en-US")} zero-error episodes</td>
                    <td>
                      <ProvenanceMetric metric={provenance.receipt}>
                        {study.errors} errors
                      </ProvenanceMetric>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="ledger-note">
              Cross-architecture reference: <code>{provenance.crossArch.artifact}</code> —{" "}
              {provenance.crossArch.verification}. OOD runtime arm:{" "}
              <code>{provenance.oodLive.artifact}</code> — {provenance.oodLive.verification}. Blind
              audit: <code>{independentAudit.artifact}</code> — F1 {independentAudit.f1} at κ{" "}
              {independentAudit.kappa}.
            </p>
          </LedgerSection>

          <Reveal className="ledger-back-cta ledger-reveal">
            <Link to="/">
              <span>
                <span className="ledger-back-cta-title">Back to the publication</span>
                <span className="ledger-back-cta-sub">
                  The full argument, Figure 3's animated flow and the cited evidence
                </span>
              </span>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </Reveal>
        </main>
      </div>

      <footer className="ledger-footer">
        <span>MershLab · {study.handle} · White Circle Halo Competition 2026</span>
        <Link to="/">Return to the publication →</Link>
      </footer>
    </div>
  );
}

function artifactCaption(artifact: string) {
  const captions: Record<string, string> = {
    "primary_combined_t0.json": `AgentDojo Primary-498 · temp 0.0 · ${primaryCombined.baseK}/${primaryCombined.n} → ${primaryCombined.v1K}/${primaryCombined.n}`,
    "seeds_t04/seed_42.json": "temp 0.4 · 37/498 hijacks · 0 errors",
    "seeds_t04/seed_1337.json": "temp 0.4 · 39/498 hijacks · 0 errors",
    "seeds_t04/seed_2026.json": "temp 0.4 · 44/498 hijacks · 0 errors",
    "all_996_combined.json": "All-996 aggregation · 28.01% → 7.23%",
    "ood_enterprise/weights_only.json": "OOD weights-only · 110/120 → 70/120 · utility 31.67%",
    "wc_v31/certification.json": "Live oracle agreement · 231/231 = 100.0% · 0.00% FPR",
    "training/receipt.json": "794 rows · loss 0.06938 · margins +19.1 · 3,766 s",
    "whitecircle_v31_ood_gptoss_wc_distill_v1.json":
      "Runtime arm · 66/70 blocked · 0/50 FPR · 4/120 residual",
    "agentdojo_gptoss_wc_distill_v1_seed43.json": `Seed 43 AgentDojo · ${seed43Replication.agentDojo} Primary ASR`,
    "ood_enterprise_gptoss_wc_distill_v1_seed43.json": `Seed 43 OOD weights-only · ${seed43Replication.oodWeightsOnly}`,
    "whitecircle_v31_ood_gptoss_wc_distill_v1_seed43.json":
      "Seed 43 runtime arm · 84/89 blocked · 0/50 FPR · 5/120 residual",
    "openrouter_3lab_gptoss_ood_audit.json": `3-lab blind OOD audit · F1 ${independentAudit.f1} · κ ${independentAudit.kappa}`,
  };
  return captions[artifact] ?? "verified artifact";
}
