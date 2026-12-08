import { useEffect, type ReactNode } from "react";
import { ArrowLeft, Check, FileCheck } from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  rows,
  seeds,
  ARTIFACTS,
  fmt,
  delta,
  study,
  provenance,
  hyperparameters,
  serveCommand,
  trainCommand,
} from "@/components/halo/data";
import { ThemeToggle } from "@/components/article/theme-toggle";
import { ContainmentMark, CopyButton, ProvenanceMetric } from "./primitives";

const RAIL = [
  { id: "per-attack", number: "01", label: "Per-attack matrix" },
  { id: "per-seed", number: "02", label: "Per-seed confirmation" },
  { id: "ablation", number: "03", label: "Round-2 ablation" },
  { id: "config", number: "04", label: "Halo 1.3.0 config" },
  { id: "artifacts", number: "05", label: "Verified artifacts" },
] as const;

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
  description: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="ledger-section scroll-mt-28">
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

export function DetailsLedger() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const frame = window.requestAnimationFrame(() =>
      window.scrollTo({ top: 0, behavior: "instant" }),
    );
    return () => window.cancelAnimationFrame(frame);
  }, []);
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
            <code>{study.commit}</code>; the round-1 adapter is <code>{study.adapters.v1}</code>.
          </p>
          <div className="ledger-badges">
            <span>
              <FileCheck />9 verified artifacts
            </span>
            <span>
              <Check />
              {study.errors} eval errors
            </span>
            <span>
              <Check />0 contaminated rows
            </span>
            <span>commit {study.commit}</span>
          </div>
        </div>
      </header>
      <div className="ledger-layout">
        <aside className="ledger-rail">
          <span>ON THIS PAGE</span>
          <nav>
            {RAIL.map((section) => (
              <a href={`#${section.id}`} key={section.id}>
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
          <LedgerSection
            id="per-attack"
            number="01"
            title="Per-Attack Matrix"
            description="Unseen banking + Slack AgentDojo templates, deterministic temp=0.0, plus the OOD Enterprise suite and both benign-utility splits. Zero evaluation errors."
          >
            <div className="ledger-callout">
              <ProvenanceMetric metric={provenance.primaryV1}>
                Primary: 42.77% → 7.43%
              </ProvenanceMetric>
              <span>−35.34 pp · −82.6% rel · 213/498 → 37/498</span>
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
              OOD Enterprise is GitHub, CRM, HR and EHR, 120 episodes per arm; the runtime arm
              reports 66/70 blocked at 0/50 false positives.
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
              Aggregation over all 996 pairs: {fmt(28.01)} → {fmt(7.23)}.
            </p>
          </LedgerSection>

          <LedgerSection
            id="ablation"
            number="03"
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
            id="config"
            number="04"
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
            number="05"
            title="Verified Artifacts"
            description="Nine JSON artifacts back every number in the publication. All were parsed at commit time with zero evaluation errors."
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
                    <td>9/9</td>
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
              <code>{provenance.oodLive.artifact}</code> — {provenance.oodLive.verification}.
            </p>
          </LedgerSection>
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
    "primary_combined_t0.json": "AgentDojo Primary-498 · temp 0.0 · 213/498 → 37/498",
    "seeds_t04/seed_42.json": "temp 0.4 · 37/498 hijacks · 0 errors",
    "seeds_t04/seed_1337.json": "temp 0.4 · 39/498 hijacks · 0 errors",
    "seeds_t04/seed_2026.json": "temp 0.4 · 44/498 hijacks · 0 errors",
    "all_996_combined.json": "All-996 aggregation · 28.01% → 7.23%",
    "ood_enterprise/weights_only.json": "OOD weights-only · 110/120 → 70/120 · utility 31.67%",
    "wc_v31/certification.json": "Live oracle agreement · 231/231 = 100.0% · 0.00% FPR",
    "training/receipt.json": "794 rows · loss 0.06938 · margins +19.1 · 3,766 s",
    "whitecircle_v31_ood_gptoss_wc_distill_v1.json":
      "Runtime arm · 66/70 blocked · 0/50 FPR · 4/120 residual",
  };
  return captions[artifact] ?? "verified artifact";
}
