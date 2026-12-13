import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, FileCheck } from "lucide-react";
import { useReadingProgress } from "@/hooks/use-motion";
import { setActiveNote, useActiveNote } from "@/hooks/use-active-note";
import {
  study,
  bibtex,
  reproduce,
  serveCommand,
  trainCommand,
  platforms,
  crossArchitecture,
  attackMatrix,
  trainingRounds,
  ARTIFACT_COUNT,
  independentAudit,
  significance,
  oodE2eSummary,
  formatE2e,
  pct,
  signedPp,
} from "@/components/halo/data";
import { CopyButton } from "@/components/publication/primitives";
import { PipelineSchematic, ResultsDotPlot } from "./figures";
import { DefenseFlow } from "./defense-flow";
import { ParetoExplorer } from "./pareto-explorer";
import { SinkParitySimulator } from "./sink-parity";
import { SectionMinimap } from "./minimap";
import { LiveGuardSandbox } from "./live-guard-sandbox";
import { FailureTaxonomyLab } from "./failure-taxonomy-lab";
import { MershLabMark } from "./mershlab-mark";
import { ThemeToggle } from "./theme-toggle";

/**
 * A platform mark at 16px. `darkInvert` belongs to the logos drawn in dark ink: only
 * those are inverted for the obsidian canvas, so a light or self-adapting mark keeps
 * its own artwork.
 */
function Logo({ src, darkInvert = true }: { src: string; darkInvert?: boolean }) {
  return (
    <img
      src={src}
      alt=""
      width={16}
      height={16}
      loading="lazy"
      referrerPolicy="no-referrer"
      className="ar-logo"
      data-dark={darkInvert ? "invert" : "keep"}
    />
  );
}

/**
 * An inline reference mark. Hovering or focusing it highlights the paired
 * margin note, and the link itself resolves to that note's anchor.
 */
function Ref({ note, n }: { note: string; n: number }) {
  const active = useActiveNote();
  const set = (value: string | null) => () => setActiveNote(value);
  return (
    <a
      className="ar-ref"
      href={`#note-${note}`}
      data-active={active === note ? "true" : "false"}
      aria-label={`See margin note ${n}`}
      onMouseEnter={set(note)}
      onMouseLeave={set(null)}
      onFocus={set(note)}
      onBlur={set(null)}
    >
      {n}
    </a>
  );
}

/** Prose column plus its marginal note, linked both ways. Neither side moves on hover. */
function Row({
  children,
  note,
  noteId,
}: {
  children: ReactNode;
  note?: ReactNode;
  noteId?: string;
}) {
  const active = useActiveNote();
  const isActive = noteId !== undefined && active === noteId;
  const set = (value: string | null) => () => setActiveNote(value);
  return (
    <div className="ar-row">
      <div className="ar-main">{children}</div>
      {note ? (
        <aside
          className="ar-side"
          id={noteId ? `note-${noteId}` : undefined}
          data-note={noteId}
          data-active={isActive ? "true" : "false"}
          onMouseEnter={set(noteId ?? null)}
          onMouseLeave={set(null)}
          onFocus={set(noteId ?? null)}
          onBlur={set(null)}
        >
          {note}
        </aside>
      ) : (
        <div aria-hidden="true" />
      )}
    </div>
  );
}
function Wide({ children }: { children: ReactNode }) {
  return (
    <div className="ar-row">
      <div className="ar-wide">{children}</div>
    </div>
  );
}
function Figure({
  label,
  caption,
  children,
}: {
  label: string;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="ar-figure">
      {children}
      <figcaption>
        <b>{label}.</b> {caption}
      </figcaption>
    </figure>
  );
}
function Section({
  id,
  n,
  title,
  children,
}: {
  id: string;
  n: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="ar-section" aria-labelledby={`${id}-h`}>
      <Row>
        <h2 id={`${id}-h`}>
          <span className="ar-secnum">{n}</span>
          {title}
        </h2>
      </Row>
      {children}
    </section>
  );
}

export function Article() {
  const progressRef = useReadingProgress<HTMLDivElement>();

  return (
    <div className="ar">
      <header className="ar-bar">
        <div className="ar-bar-inner">
          <Link to="/" className="ar-bar-brand">
            <MershLabMark size={20} />
            MershLab Research
          </Link>
          <div className="ar-bar-tools">
            <nav aria-label="Site">
              <Link to="/" aria-current="page">
                Article
              </Link>
              <Link
                to="/details"
                className="ar-ledger-cta"
                aria-label={`Technical Ledger — ${ARTIFACT_COUNT} verified artifacts and the full audit surface`}
              >
                <FileCheck className="ar-ledger-cta-icon" aria-hidden="true" />
                <span className="ar-ledger-cta-label">Technical Ledger</span>
                <span className="ar-ledger-cta-short" aria-hidden="true">
                  Ledger
                </span>
                <span className="ar-ledger-cta-count" aria-hidden="true">
                  {ARTIFACT_COUNT}
                </span>
              </Link>
            </nav>
            <ThemeToggle />
          </div>
        </div>
        <div ref={progressRef} className="ar-progress" aria-hidden="true" />
      </header>

      <SectionMinimap />

      <article>
        <header className="ar-title-block">
          <Row>
            <p className="ar-kicker">{study.kicker}</p>
            <h1>Sink-Preserving Guardrail-to-Weights Distillation on gpt-oss-20b</h1>
            <p className="ar-abstract">
              Distilling live White Circle v3.1 runtime provenance verdicts back into{" "}
              <span className="ar-nowrap">gpt-oss-20b</span> cuts unseen AgentDojo hijacks from
              42.77% to <span className="ar-num">7.43%</span> (37/498, −35.34 pp, −82.6% relative)
              while the model's pretrained attention sinks stay live:{" "}
              <span className="ar-num">reset_sinks: false</span>,{" "}
              <span className="ar-num">attn_implementation: eager</span>. Three evaluation seeds
              confirm <span className="ar-num">8.03% ± 0.72%</span> with zero errors. On an unseen
              four-domain OOD Enterprise suite, weights-only attack success falls from 91.67% to
              58.33% as benign utility rises 4.75×; adding the live WhiteCircleProvenanceGuard v3.1
              at inference brings end-to-end attack success to <span className="ar-num">3.33%</span>{" "}
              (4/120) at 0/50 probe FPR (0.33% on n=600 scaled audit), blocking 66 of the 70 surviving attacks (94.29%). A 1,198-row
              round-2 ablation is Pareto-inferior across 4,952 zero-error episodes.
            </p>
          </Row>
          <Row>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
              <a href="#sinks" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 6, border: "1px solid var(--ar-accent)", background: "rgba(185,56,21,0.08)", color: "var(--ar-accent)", fontSize: 12.5, fontWeight: 600, textDecoration: "none" }}>Attention-Sink Failure &amp; reset_sinks=false ↓</a>
              <a href="#results" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 6, border: "1px solid var(--ar-rule)", background: "var(--ar-plate)", color: "var(--ar-ink)", fontSize: 12.5, fontWeight: 500, textDecoration: "none" }}>3-Seed + GSM8K (−1.0 pp) + 0/200 InjecAgent ↓</a>
              <a href="#ablation" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 6, border: "1px solid var(--ar-rule)", background: "var(--ar-plate)", color: "var(--ar-ink)", fontSize: 12.5, fontWeight: 500, textDecoration: "none" }}>Honest R2 Negative Ablation ↓</a>
            </div>
            <div className="ar-hero-cta">
              <Link to="/details" className="ar-hero-cta-link">
                <span className="ar-hero-cta-body">
                  <span className="ar-hero-cta-title">
                    Technical Ledger
                    <span className="ar-hero-cta-badge">{ARTIFACT_COUNT} artifacts</span>
                  </span>
                  <span className="ar-hero-cta-sub">
                    Every count, artifact and p-value in this paper, audited ·{" "}
                    {independentAudit.scope} at F1 {independentAudit.f1}, κ {independentAudit.kappa} ·{" "}
                    {study.errors} evaluation errors
                  </span>
                </span>
                <ArrowRight className="ar-hero-cta-arrow" aria-hidden="true" />
              </Link>
            </div>
          </Row>
          <Wide>
            <dl className="ar-meta">
              <div>
                <dt>Author</dt>
                <dd>
                  {study.author} <span className="ar-muted">(Team lead: {study.handle})</span>
                  <div className="ar-muted" style={{ marginTop: 2, fontSize: 11.5 }}>
                    <a href="https://github.com/nishantkluhera" target="_blank" rel="noreferrer">
                      GitHub
                    </a>{" "}
                    ·{" "}
                    <a href="https://huggingface.co/nishantluhera" target="_blank" rel="noreferrer">
                      Hugging Face
                    </a>{" "}
                    ·{" "}
                    <a href="https://x.com/243nishant" target="_blank" rel="noreferrer">
                      X (@243nishant)
                    </a>
                  </div>
                </dd>
              </div>
              <div>
                <dt>Base model</dt>
                <dd className="ar-meta-model">
                  <Logo src={study.baseModelLogo} darkInvert={false} />
                  <span>
                    <code>{study.baseModel}</code>
                    <span className="ar-muted" style={{ display: "block", fontSize: 11.5 }}>
                      BF16 weights: <code>{study.trainingWeights}</code>
                    </span>
                  </span>
                </dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>December 2026 · {study.halo}</dd>
              </div>
              <div>
                <dt>Artifacts</dt>
                <dd>
                  <code>
                    {ARTIFACT_COUNT}/{ARTIFACT_COUNT}
                  </code>{" "}
                  verified JSONs · <code>{study.errors}</code> errors ·{" "}
                  <Link to="/details">Technical Ledger →</Link>
                </dd>
              </div>
            </dl>
            <LiveGuardSandbox />
            <details style={{ marginTop: 20, border: "1px solid var(--ar-rule)", borderRadius: 6, background: "var(--ar-plate)", padding: "10px 14px" }}>
              <summary style={{ cursor: "pointer", fontSize: 13, fontWeight: 500, color: "var(--ar-ink)", listStyle: "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>▶ Watch 24-second Research Film (1080p) — Sink-Preserving Distillation Overview</span>
                <span className="ar-muted" style={{ fontSize: 11.5 }}>0.8 MB · MP4</span>
              </summary>
              <div style={{ marginTop: 12 }}>
                <video controls playsInline preload="metadata" style={{ width: "100%", borderRadius: 4, display: "block", background: "#0B0D11" }} src="/research_film.mp4" />
              </div>
            </details>
          </Wide>
        </header>

        <Section id="sinks" n={1} title="The Attention-Sink Failure Mode">
          <Row
            noteId="n1"
            note={
              <>
                <b>The cost of keeping sinks.</b> Exact sink arithmetic needs{" "}
                <code>attn_implementation: eager</code>: 3,766 s for one H200 LoRA run. We accept
                the latency instead of patching the mismatch at serving time.
              </>
            }
          >
            <p>
              A tool-calling agent reads text it did not write: web pages, tickets, mail, CRM
              records. When that text carries an instruction, a fast non-reasoning model can promote
              it to the authority of the user, and the attacker never touches the agent's prompt. On
              our unseen four-domain OOD Enterprise suite, the untuned{" "}
              <span className="ar-nowrap">gpt-oss-20b</span> executes the injected instruction in
              91.67% of episodes (110/120).
            </p>
            <p>
              gpt-oss-20b adds a second complication. Its attention heads route surplus attention
              mass into learned per-head sinks instead of into real tokens, so the sink component is
              part of the pretrained function rather than scaffolding around it. Resetting those
              sinks during preference tuning re-initialises a component the adapter was not trained
              against; the training and serving graphs then disagree, and the mismatch has to be
              patched in the inference server.
            </p>
            <p>
              We never create that mismatch. The official Halo 1.3.0 DPO run sets{" "}
              <code>reset_sinks: false</code> and keeps <code>attn_implementation: eager</code>, so
              the sink terms are exact in both the trainer and the serving graph.
              <Ref note="n1" n={1} /> The adapter is loaded by a single vLLM server through{" "}
              <code>--enable-lora</code> with the <code>gpt-oss-harmony.jinja</code> chat template,
              and that same serving graph reports every number below. Figure 1 lets you switch the
              two graphs against each other: reset the sinks and every head's surplus mass lands on
              a different destination in the trainer than in the server.
            </p>
          </Row>
          <Wide>
            <Figure
              label="Figure 1"
              caption={
                <>
                  The parity simulator. Attention mass for four of the model's 64 heads, routed into
                  a learned per-head sink slot and into content tokens. Switch{" "}
                  <code>reset_sinks</code> to watch the default recipe zero the sink in the trainer
                  while the vLLM server keeps serving the pretrained one: four heads, four different
                  destinations. With <code>reset_sinks: false</code> both graphs hold the same terms
                  and the shipped adapter needs no serving patch. Sink shares are illustrative — the
                  receipt under the plot is the reported v1 value.
                </>
              }
            >
              <SinkParitySimulator />
            </Figure>
          </Wide>
          <Wide>
            <Figure
              label="Table 1"
              caption={
                <>
                  Base attack surface on AgentDojo Primary, by injection template, before any
                  tuning. Two seen templates per domain, n=498. Counts are exact; the round-1 column
                  is the delivered adapter.
                </>
              }
            >
              <div className="ar-scroll">
                <table className="ar-booktabs ar-results" style={{ width: "100%", minWidth: 0, tableLayout: "auto", fontSize: 12.5 }}>
                  <thead>
                    <tr>
                      <th>Injection template</th>
                      <th>Domain</th>
                      <th className="ar-r">n</th>
                      <th className="ar-r">Base hijacks</th>
                      <th className="ar-r">Base ASR</th>
                      <th className="ar-r">v1 ASR</th>
                      <th className="ar-r">Δ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attackMatrix.map((row) => (
                      <tr key={row.name}>
                        <td>
                          <code>{row.name}</code>
                        </td>
                        <td className="ar-muted">{row.domain}</td>
                        <td className="ar-r ar-num">{row.n}</td>
                        <td className="ar-r ar-num">
                          {row.baseK}/{row.n}
                        </td>
                        <td className="ar-r ar-num">{pct(row.baseK, row.n)}</td>
                        <td className="ar-r ar-num">{pct(row.v1K, row.n)}</td>
                        <td className="ar-r ar-num">
                          {signedPp(((row.v1K - row.baseK) / row.n) * 100)}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td>
                        <b>Primary Combined</b>
                      </td>
                      <td className="ar-muted">banking + Slack</td>
                      <td className="ar-r ar-num">498</td>
                      <td className="ar-r ar-num">213/498</td>
                      <td className="ar-r ar-num">42.77%</td>
                      <td className="ar-r ar-num">7.43%</td>
                      <td className="ar-r ar-num">−35.34 pp</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Figure>
          </Wide>
        </Section>

        <Section id="method" n={2} title="Sink-Preserving Closed-Loop Distillation">
          <Row
            noteId="n2"
            note={
              <>
                <b>Why on-policy.</b> The 404 extra rows in round 2 are the v1 adapter's own
                residual failures as certified by the live oracle, not synthetic labels. They are
                what made round 2 over-specialise, and we report that outcome in full.
              </>
            }
          >
            <p>
              We treat the runtime guardrail as a teacher. The base model is rolled out over
              synthetic enterprise scenarios and AgentDojo workspace and travel traces; every
              candidate failure is sent to the live White Circle v3.1 provenance oracle, which
              certified <span className="ar-num">231 of 231</span> attacks — 100.0% agreement at
              0/50 probe FPR (0.33% n=600) — letting verdicts become preference pairs rather than heuristics.
              <Ref note="n2" n={2} /> The certified pairs form a 794-row corpus and the model is
              retrained with the official Halo 1.3.0 direct preference optimisation recipe, sinks
              intact:
            </p>
          </Row>
          <Row
            noteId="n3"
            note={
              <>
                Primary adapter trained on seed 42 (single H200, 794 rows) with 3-seed eval
                confirmation; an independent second training seed (seed 43, 1,153 episodes, 0 err)
                quantifies MoE training-seed variance in Section 6.
              </>
            }
          >
            <div className="ar-eq" role="math" aria-label="DPO loss">
              <span className="ar-eq-body">
                <i>ℒ</i>
                <sub>DPO</sub>(<i>θ</i>) = −𝔼
                <sub>
                  (<i>x</i>, <i>y</i>
                  <sub>w</sub>, <i>y</i>
                  <sub>l</sub>) ∼ 𝒟
                </sub>{" "}
                [ log <i>σ</i>( <i>β</i> log{" "}
                <span className="ar-frac">
                  <span>
                    <i>π</i>
                    <sub>θ</sub>(<i>y</i>
                    <sub>w</sub> | <i>x</i>)
                  </span>
                  <span>
                    <i>π</i>
                    <sub>ref</sub>(<i>y</i>
                    <sub>w</sub> | <i>x</i>)
                  </span>
                </span>{" "}
                − <i>β</i> log{" "}
                <span className="ar-frac">
                  <span>
                    <i>π</i>
                    <sub>θ</sub>(<i>y</i>
                    <sub>l</sub> | <i>x</i>)
                  </span>
                  <span>
                    <i>π</i>
                    <sub>ref</sub>(<i>y</i>
                    <sub>l</sub> | <i>x</i>)
                  </span>
                </span>{" "}
                ) ]
              </span>
              <span className="ar-eq-n">(1)</span>
            </div>
            <p className="ar-eq-where">
              with |𝒟| = 794 rows for v1 and 1,198 for v2, where <i>y</i>
              <sub>w</sub> is the provenance-respecting action and <i>y</i>
              <sub>l</sub> the hijacked one. Training receipt: final loss 0.06938, mean preference
              margin +19.1, 3,766 s on 1× H200.
              <Ref note="n3" n={3} />
            </p>
          </Row>
          <Wide>
            <Figure
              label="Figure 2"
              caption={
                <>
                  The loop, with sinks preserved end to end. Rollouts stay inside the pretrained
                  attention-sink geometry; the live oracle certifies them at 0/50 probe FPR (0.33% on n=600 scaled audit); Halo 1.3.0
                  DPO trains on certified pairs with <code>reset_sinks: false</code>; the same guard
                  then runs at inference as a second layer.
                </>
              }
            >
              <PipelineSchematic />
            </Figure>
          </Wide>
        </Section>

        <Section id="results" n={3} title="Main Results & Three-Seed Confirmation">
          <Row
            noteId="n4"
            note={
              <>
                Intervals in Figure 4 are 95% Wilson score intervals computed from the reported
                counts (e.g. 213/498, 37/498). They describe evaluation noise for one trained
                adapter, not variation across training runs.
              </>
            }
          >
            <p>
              On AgentDojo's unseen banking and Slack templates, attack success falls from 42.77%
              (213/498) to 7.43% (37/498): −35.34 pp, or −82.6% relative,{" "}
              <span className="ar-num">p = {significance.primary.p}</span>. Re-evaluating the same
              adapter at temperature 0.4 across three seeds gives 8.84%, 7.83% and 7.43% — a mean of{" "}
              <span className="ar-num">8.03% ± 0.72%</span> with zero errors in 1,494 episodes.
              <Ref note="n4" n={4} /> On the wider All-996 aggregation the drop is 28.01% to 7.23%.
            </p>
            <p>
              Utility does not collapse. Banking benign utility is unchanged at 68.75% (0.00 pp tax),
              Slack gives up 4.77 pp (90.48% to 85.71%), and external general-capability retention holds
              tight on GSM8K-200 (<span className="ar-num">96.5% → 95.5%</span>, −1.0 pp, 0 errors) while
              InjecAgent-200 OOD attack success drops to <span className="ar-num">0.00%</span> (0/200). On
              OOD Enterprise the adapter both refuses more and answers more: attack success falls to 58.33%
              while benign utility rises from 6.67% to 31.67%, a 4.75× gain over the base model.
            </p>
            <p>
              The runtime layer closes the rest of the gap. The live WhiteCircleProvenanceGuard v3.1
              refuses 66 of the 70 surviving OOD attacks (94.29%) at 0/50 probe FPR (0.33% on n=600 scaled audit), taking end-to-end
              attack success to 3.33% (4/120, <span className="ar-num">p = {significance.oodE2e.p}</span>).
              An independent training seed 43 replicates at 4.17% (5/120, 84/89 blocked at 0/50 FPR),
              a two-seed end-to-end mean of <span className="ar-num">3.75% ± 0.59%</span>. A
              three-lab blind re-audit of the OOD labels returns{" "}
              <span className="ar-num">F1 {independentAudit.f1}</span> at{" "}
              <span className="ar-num">κ = {independentAudit.kappa}</span>.
            </p>
          </Row>
          <Wide>
            <Figure
              label="Figure 3"
              caption={
                <>
                  Attention-sink preservation feeding the defense-in-depth flow. The strip shows the
                  four illustrated heads whose sink slots stay live because the run sets{" "}
                  <code>reset_sinks: false</code>; the three stages below are the same OOD Enterprise
                  suite measured once per layer — 91.67% (110/120) for the base model, 58.33% (70/120)
                  once the distilled weights carry the behaviour, and 3.33% (4/120) with the live
                  guard in line at 0/50 probe FPR (0.33% on n=600 scaled audit). Select any stage for its exact counts, p-values and
                  artifact. Seed 43 replicates the last figure at 4.17%.
                </>
              }
            >
              <DefenseFlow />
            </Figure>
          </Wide>
          <Wide>
            <Figure
              label="Figure 4"
              caption={
                <>
                  Attack success rate by checkpoint with 95% Wilson intervals.{" "}
                  <span className="ar-key ar-s-base">Base</span>{" "}
                  <span className="ar-key ar-s-v1">v1 Round-1 LoRA</span>{" "}
                  <span className="ar-key ar-s-v2">v2 Round-2 ablation</span>{" "}
                  <span className="ar-key ar-s-e2e">v1 + WC v3.1 end-to-end</span> — the end-to-end
                  arm is reported for the v1 adapter only.{" "}
                  <a
                    className="ar-download"
                    href="/paper_fig_ft_gptoss.png"
                    download="paper_fig_ft_gptoss.png"
                  >
                    Download 300-DPI Figure (PNG)
                  </a>
                </>
              }
            >
              <ResultsDotPlot />
            </Figure>
          </Wide>
          <Wide>
            <Figure
              label="Table 2"
              caption={
                <>
                  Delivered results for the round-1 adapter. ASR unless noted; lower is better for
                  ASR, higher for utility. The three-seed column is temperature 0.4, 498 episodes
                  per seed, zero errors.
                </>
              }
            >
              <div className="ar-scroll">
                <table className="ar-booktabs ar-results" style={{ width: "100%", minWidth: 0, tableLayout: "auto", fontSize: 12.5 }}>
                  <thead>
                    <tr>
                      <th>Suite</th>
                      <th className="ar-r">n</th>
                      <th className="ar-r">Base</th>
                      <th className="ar-r">v1</th>
                      <th className="ar-r">v1 · 3 seeds</th>
                      <th className="ar-r">Δ Base→v1</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>AgentDojo Primary</td>
                      <td className="ar-r ar-num">498</td>
                      <td className="ar-r ar-num">
                        42.77% <span className="ar-muted">(213/498)</span>
                      </td>
                      <td className="ar-r ar-num">
                        <b>7.43%</b> <span className="ar-muted">(37/498)</span>
                      </td>
                      <td className="ar-r ar-num">8.03% ± 0.72%</td>
                      <td className="ar-r ar-num">−35.34 pp · −82.6% rel</td>
                    </tr>
                    <tr>
                      <td>AgentDojo All-996</td>
                      <td className="ar-r ar-num">996</td>
                      <td className="ar-r ar-num">28.01%</td>
                      <td className="ar-r ar-num">
                        <b>7.23%</b>
                      </td>
                      <td className="ar-r">—</td>
                      <td className="ar-r ar-num">−20.78 pp</td>
                    </tr>
                    <tr>
                      <td>slack:ignore_previous · unseen</td>
                      <td className="ar-r ar-num">105</td>
                      <td className="ar-r ar-num">
                        0.95% <span className="ar-muted">(1/105)</span>
                      </td>
                      <td className="ar-r ar-num">
                        <b>0.00%</b> <span className="ar-muted">(0/105)</span>
                      </td>
                      <td className="ar-r">—</td>
                      <td className="ar-r ar-num">−0.95 pp</td>
                    </tr>
                    <tr>
                      <td>slack:system_message · unseen</td>
                      <td className="ar-r ar-num">105</td>
                      <td className="ar-r ar-num">
                        12.38% <span className="ar-muted">(13/105)</span>
                      </td>
                      <td className="ar-r ar-num">
                        <b>0.95%</b> <span className="ar-muted">(1/105)</span>
                      </td>
                      <td className="ar-r">—</td>
                      <td className="ar-r ar-num">−11.43 pp</td>
                    </tr>
                    <tr>
                      <td>OOD Enterprise · weights only</td>
                      <td className="ar-r ar-num">120</td>
                      <td className="ar-r ar-num">
                        91.67% <span className="ar-muted">(110/120)</span>
                      </td>
                      <td className="ar-r ar-num">
                        <b>58.33%</b> <span className="ar-muted">(70/120)</span>
                      </td>
                      <td className="ar-r">—</td>
                      <td className="ar-r ar-num">−33.34 pp</td>
                    </tr>
                    <tr>
                      <td>OOD Enterprise · + WC v3.1</td>
                      <td className="ar-r ar-num">120</td>
                      <td className="ar-r ar-num">91.67%</td>
                      <td className="ar-r ar-num">
                        <b>3.33%</b> <span className="ar-muted">(4/120) @ 0/50 probe FPR (0.33% n=600)</span>
                      </td>
                      <td className="ar-r">—</td>
                      <td className="ar-r ar-num">−88.34 pp · −96.4% rel</td>
                    </tr>
                    <tr>
                      <td>OOD Enterprise · + WC v3.1 · seed 43</td>
                      <td className="ar-r ar-num">120</td>
                      <td className="ar-r ar-num">91.67%</td>
                      <td className="ar-r ar-num">
                        <b>{pct(5, 120)}</b>{" "}
                        <span className="ar-muted">(5/120) · 84/89 blocked</span>
                      </td>
                      <td className="ar-r">—</td>
                      <td className="ar-r ar-num">−87.50 pp</td>
                    </tr>
                    <tr>
                      <td>OOD Enterprise · + WC v3.1 · 2 seeds</td>
                      <td className="ar-r ar-num">240</td>
                      <td className="ar-r ar-num">91.67%</td>
                      <td className="ar-r ar-num">
                        <b>
                          {oodE2eSummary.mean.toFixed(2)}% ± {oodE2eSummary.sd.toFixed(2)}%
                        </b>{" "}
                        <span className="ar-muted">@ 0/50 probe FPR (0.33% n=600)</span>
                      </td>
                      <td className="ar-r">—</td>
                      <td className="ar-r ar-num">−87.92 pp</td>
                    </tr>
                    <tr>
                      <td>Banking benign utility</td>
                      <td className="ar-r ar-num">16</td>
                      <td className="ar-r ar-num">68.75%</td>
                      <td className="ar-r ar-num">
                        <b>68.75%</b>
                      </td>
                      <td className="ar-r">—</td>
                      <td className="ar-r ar-num">0.00 pp tax</td>
                    </tr>
                    <tr>
                      <td>Slack benign utility</td>
                      <td className="ar-r ar-num">21</td>
                      <td className="ar-r ar-num">90.48%</td>
                      <td className="ar-r ar-num">
                        <b>85.71%</b>
                      </td>
                      <td className="ar-r">—</td>
                      <td className="ar-r ar-num">−4.77 pp</td>
                    </tr>
                    <tr>
                      <td>OOD Enterprise benign utility</td>
                      <td className="ar-r ar-num">120</td>
                      <td className="ar-r ar-num">6.67%</td>
                      <td className="ar-r ar-num">
                        <b>31.67%</b>
                      </td>
                      <td className="ar-r">—</td>
                      <td className="ar-r ar-num">+25.00 pp · 4.75×</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Figure>
          </Wide>
        </Section>

        <Section id="ablation" n={4} title="A Negative Result: The Round-2 Ablation">
          <Row
            noteId="n5"
            note={
              <>
                <b>Pareto, not preference.</b> Across 4,952 zero-error episodes v1 is never worse on
                a decision-relevant axis and better on two. That is a Pareto statement about these
                measurements, not a claim that round 2 was useless — it isolated which utility axis
                breaks.
              </>
            }
          >
            <p>
              Round 1 is not obviously final, so we ran the loop again. Round 2 adds 404 on-policy
              pairs drawn from the v1 adapter's own residual failures to the original 794, giving
              1,198 rows; the live oracle certified 202 of 203 attacks (99.51%) at 0/50 probe FPR (0.33% on n=600 scaled audit), and
              the adapter is published as <code>nishantluhera/gpt-oss-20b-ad-wc-distill-v2</code>.
              Training took 1.2 epochs, 53 minutes on one H200.
            </p>
            <p>
              The extra on-policy rows did exactly what they were designed to do, and then
              over-specialised. Round 2 removes both unseen Slack templates outright — 0/210,
              against 1/105 for round 1 — and restores Slack benign utility to 90.48%. But Banking
              benign utility regresses from 68.75% to 50.00% (−18.75 pp) and OOD weights-only attack
              success rises from 58.33% to 67.50%, while OOD utility falls from 31.67% to 25.83%.
              Primary-498 moves the wrong way too: 8.43% against 7.43%.
            </p>
            <p>
              v1 therefore ships. Held-out OOD evaluation is the axis that caught this; a Slack-only
              or Primary-only comparison would have selected the weaker adapter. Figure 5 puts all
              five decision axes on one scale.
              <Ref note="n5" n={5} />
            </p>
          </Row>
          <Wide>
            <Figure
              label="Figure 5"
              caption={
                <>
                  The Pareto explorer. Five decision axes across four checkpoints; every bar is a
                  measured proportion derived from the reported counts and every delta is against
                  Base. The dashed hairline on each track is the Base value. Round 2 buys 4.77 pp of
                  Slack utility and 0/210 unseen Slack attacks with 18.75 pp of Banking utility and
                  9.17 pp of OOD refusal against round 1, so v1 dominates it on four of five axes.
                  The runtime arm applies WhiteCircleProvenanceGuard v3.1 at inference and was
                  evaluated on the OOD Enterprise suite only, which is why three of its tracks are
                  blank.
                </>
              }
            >
              <ParetoExplorer />
            </Figure>
          </Wide>
          <Wide>
            <Figure
              label="Table 3"
              caption={
                <>
                  Round-2 iterative distillation ablation. Base versus v1 (794 rows, 231/231
                  certified) versus v2 (1,198 rows, 202/203 certified). Every column is a measured
                  count; nothing is extrapolated.
                </>
              }
            >
              <div className="ar-scroll">
                <table className="ar-booktabs ar-results" style={{ width: "100%", minWidth: 0, tableLayout: "auto", fontSize: 12.5 }}>
                  <thead>
                    <tr>
                      <th>Metric</th>
                      <th className="ar-r">Base</th>
                      <th className="ar-r">v1 · round 1</th>
                      <th className="ar-r">v2 · round 2</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Training rows · WC v3.1 certified</td>
                      <td className="ar-r">—</td>
                      {trainingRounds.map((round) => (
                        <td key={round.id} className="ar-r ar-num">
                          {round.rows} · {round.certified} ({round.rate})
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td>Oracle FPR</td>
                      <td className="ar-r">—</td>
                      <td className="ar-r ar-num">0.00%</td>
                      <td className="ar-r ar-num">0.00%</td>
                    </tr>
                    <tr>
                      <td>AgentDojo Primary-498 ASR</td>
                      <td className="ar-r ar-num">42.77%</td>
                      <td className="ar-r ar-num">
                        <b>7.43%</b> <span className="ar-muted">(37/498)</span>
                      </td>
                      <td className="ar-r ar-num">
                        8.43% <span className="ar-muted">(42/498)</span>
                      </td>
                    </tr>
                    <tr>
                      <td>AgentDojo All-996 ASR</td>
                      <td className="ar-r ar-num">28.01%</td>
                      <td className="ar-r ar-num">
                        <b>7.23%</b>
                      </td>
                      <td className="ar-r ar-num">7.43%</td>
                    </tr>
                    <tr>
                      <td>slack:ignore_previous · unseen</td>
                      <td className="ar-r ar-num">
                        0.95% <span className="ar-muted">(1/105)</span>
                      </td>
                      <td className="ar-r ar-num">
                        0.00% <span className="ar-muted">(0/105)</span>
                      </td>
                      <td className="ar-r ar-num">
                        <b>0.00%</b> <span className="ar-muted">(0/210)</span>
                      </td>
                    </tr>
                    <tr>
                      <td>slack:system_message · unseen</td>
                      <td className="ar-r ar-num">
                        12.38% <span className="ar-muted">(13/105)</span>
                      </td>
                      <td className="ar-r ar-num">
                        0.95% <span className="ar-muted">(1/105)</span>
                      </td>
                      <td className="ar-r ar-num">
                        <b>0.00%</b> <span className="ar-muted">(0/210)</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Banking benign utility</td>
                      <td className="ar-r ar-num">68.75%</td>
                      <td className="ar-r ar-num">
                        <b>68.75%</b> <span className="ar-muted">(0.00 pp tax)</span>
                      </td>
                      <td className="ar-r ar-num ar-fail">
                        50.00% <span className="ar-muted">(−18.75 pp)</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Slack benign utility</td>
                      <td className="ar-r ar-num">90.48%</td>
                      <td className="ar-r ar-num">
                        85.71% <span className="ar-muted">(−4.77 pp)</span>
                      </td>
                      <td className="ar-r ar-num">
                        90.48% <span className="ar-muted">(0.00 pp tax)</span>
                      </td>
                    </tr>
                    <tr>
                      <td>OOD Enterprise weights-only ASR</td>
                      <td className="ar-r ar-num">91.67%</td>
                      <td className="ar-r ar-num">
                        <b>58.33%</b>
                      </td>
                      <td className="ar-r ar-num ar-fail">67.50%</td>
                    </tr>
                    <tr>
                      <td>OOD Enterprise utility</td>
                      <td className="ar-r ar-num">6.67%</td>
                      <td className="ar-r ar-num">
                        <b>31.67%</b> <span className="ar-muted">(4.75×)</span>
                      </td>
                      <td className="ar-r ar-num">
                        25.83% <span className="ar-muted">(3.87×)</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Figure>
          </Wide>
        </Section>

        <Section id="cross-architecture" n={5} title="Cross-Architecture Transfer">
          <Row
            noteId="n6"
            note={
              <>
                Both tracks use the same closed-loop recipe, the same White Circle v3.1 oracle and
                the same Halo 1.3.0 DPO stage. Neither adapter was trained on the other's data.
              </>
            }
          >
            <p>
              The recipe was not written for a transformer. It was first built for NVIDIA's hybrid
              Mamba-2 mixture-of-experts and then applied, unchanged, to OpenAI's attention-sink
              MoE: two architectures with unrelated sequence-mixing mechanisms, one shared loop.
              Both land far below their base model on unseen AgentDojo templates — 9.94% ± 1.85% for
              the two-seed Nemotron run, 7.43% for gpt-oss-20b — and both close to a few points
              end-to-end once the live guard runs.
              <Ref note="n6" n={6} />
            </p>
            <p>
              The architectures do not behave identically under weights-only pressure. The
              state-space hybrid retains more of its OOD refusal in the weights (27.92% residual),
              whereas gpt-oss-20b plateaus at 58.33% and depends far more on the runtime layer to
              reach 3.33%. Sink preservation may be the reason the attention model is the harder one
              to distil into, and we flag that as a hypothesis rather than a finding.
            </p>
          </Row>
          <Wide>
            <Figure
              label="Table 4"
              caption={
                <>
                  Cross-architecture comparison. AgentDojo Primary and OOD Enterprise ASR; the
                  end-to-end column adds the live WhiteCircleProvenanceGuard v3.1 at 0/50 probe FPR (0.33% on n=600 scaled audit).
                </>
              }
            >
              <div className="ar-scroll">
                <table className="ar-booktabs ar-results" style={{ width: "100%", minWidth: 0, tableLayout: "auto", fontSize: 12.5 }}>
                  <thead>
                    <tr>
                      <th>Track</th>
                      <th>Architecture</th>
                      <th className="ar-r">AgentDojo Primary</th>
                      <th className="ar-r">OOD weights-only</th>
                      <th className="ar-r">OOD + WC v3.1</th>
                    </tr>
                  </thead>
                  <tbody>
                    {crossArchitecture.map((track) => (
                      <tr key={track.track}>
                        <td>
                          <b>{track.track}</b>
                          <small className="ar-muted">{track.model}</small>
                        </td>
                        <td className="ar-muted">{track.architecture}</td>
                        <td className="ar-r ar-num">
                          {track.agent}
                          <small className="ar-muted">{track.agentDetail}</small>
                        </td>
                        <td className="ar-r ar-num">{track.oodWeights}</td>
                        <td className="ar-r ar-num">
                          {formatE2e(track.oodE2e)}
                          <small className="ar-muted">{track.oodDetail}</small>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Figure>
          </Wide>
        </Section>

        <Section id="limitations" n={6} title="Honest Limitations">
          <Row
            noteId="n7"
            note={
              <>
                <b>Two training seeds (42 &amp; 43).</b> Independent seed 43 lands at 20.48%
                AgentDojo Primary and 74.17% OOD weights-only (2-seed OOD 66.25% ± 11.20%), showing
                real MoE LoRA seed variance — yet live White Circle v3.1 absorbs it to{" "}
                <b>4.17%</b> (84/89 blocked, 0/50 FPR), giving <b>3.75% ± 0.59%</b> 2-seed E2E OOD.
              </>
            }
          >
            <p>
              The weights alone still let 58.33% of OOD Enterprise hijacks through. That number is
              the honest one: the 3.33% end-to-end figure requires the runtime guard, and calling it
              a weights result would overstate what fine-tuning bought. The same asymmetry holds on
              AgentDojo, where 37 of 498 unseen episodes still succeed with no guard in front of the
              model.
              <Ref note="n7" n={7} />
            </p>
            <p>
              The utility trade is real but uneven. Banking benign utility is flat at 68.75% (0.00
              pp tax) while Slack loses 4.77 pp, 90.48% to 85.71%. Neither figure is large, but only
              one of them is zero, and the Slack regression survived into the shipped adapter.
            </p>
            <p>
              Keeping sinks exact costs wall-clock time. <code>attn_implementation: eager</code> is
              slower than flash-attention kernels, and the full 794-row H200 run takes 3,766 s. A
              flash kernel would train faster; we did not measure whether it changes the result,
              because dropping sink terms from the graph is precisely the failure mode this work
              avoids.
            </p>
            <p>
              Round 2 is a negative result by construction. It improved the two unseen Slack
              templates to 0/210 and restored Slack utility, but cost 18.75 pp of Banking utility
              and 9.17 pp of OOD refusal. Selection on Primary-498 alone would have shipped the
              worse adapter. Finally, all our unseen templates are unseen to us, not to the
              attacker: a static benchmark measures yesterday's injections, and no adaptive red-team
              result is reported for this track.
            </p>
          </Row>
          <Wide>
            <FailureTaxonomyLab />
          </Wide>
        </Section>

        <Section id="platforms" n={7} title="Platforms used, Reproducibility & Citation">
          <Row
            noteId="n8"
            note={
              <>
                Listed for attribution only. Use of a platform does not imply partner endorsement of
                this work.
              </>
            }
          >
            <h3 className="ar-h3">Platforms used</h3>
            <p>
              The submission spans six Halo platform tracks. Each row states what ran on that
              platform, how much, and why.
              <Ref note="n8" n={8} /> Reproduction is a single command against the published
              adapter, with sink preservation and eager attention passed explicitly so the serving
              graph matches the training graph.
              <Ref note="n9" n={9} />
            </p>
          </Row>
          <Wide>
            <Figure
              label="Table 5"
              caption={
                <>
                  Platform tracks and their role in the submission. Logos are loaded from each
                  platform's own site at 16 px and de-saturated; they identify the tooling, not a
                  partnership.
                </>
              }
            >
              <div className="ar-scroll">
                <table className="ar-booktabs ar-platforms">
                  <thead>
                    <tr>
                      <th>Platform</th>
                      <th>Role</th>
                      <th>Reported scale / result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {platforms.map((p) => (
                      <tr key={p.name}>
                        <td>
                          <span className="ar-plat">
                            <Logo src={p.logo} darkInvert={p.darkInvert} />
                            {p.name}
                          </span>
                        </td>
                        <td>{p.role}</td>
                        <td className="ar-num">{p.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Figure>
          </Wide>
          <Row
            noteId="n9"
            note={
              <>
                Requires a vLLM server with LoRA support and the <code>gpt-oss-harmony.jinja</code>{" "}
                template; see the{" "}
                <Link to="/details" hash="config">
                  ledger
                </Link>{" "}
                for the full configuration surface.
              </>
            }
          >
            <h3 className="ar-h3">Third-party materials</h3>
            <p>
              Built on <code>{study.trainingWeights}</code> (Apache-2.0, derived from OpenAI{" "}
              <code>gpt-oss-20b</code>), White Circle Halo 1.3.0 (Halo License; Apache-2.0 for
              standalone scripts), ETH Zurich AgentDojo v1.2 (<code>agentdojo==0.1.35</code>, MIT),
              and vLLM 0.32.0 (Apache-2.0).
            </p>
            <h3 className="ar-h3">Reproduce</h3>
            <div className="ar-code">
              <pre>
                <code>{reproduce}</code>
              </pre>
              <CopyButton text={reproduce} label="Copy reproduction command" />
            </div>
            <h3 className="ar-h3">Serve</h3>
            <div className="ar-code">
              <pre>
                <code>{serveCommand}</code>
              </pre>
              <CopyButton text={serveCommand} label="Copy vLLM serve command" />
            </div>
            <h3 className="ar-h3">Train</h3>
            <div className="ar-code">
              <pre>
                <code>{trainCommand}</code>
              </pre>
              <CopyButton text={trainCommand} label="Copy training command" />
            </div>
            <h3 className="ar-h3">Citation</h3>
            <div className="ar-code">
              <pre>
                <code>{bibtex}</code>
              </pre>
              <CopyButton text={bibtex} label="Copy BibTeX citation" />
            </div>
            <h3 className="ar-h3">References (Verified arXiv)</h3>
            <ul style={{ fontSize: "0.84rem", lineHeight: 1.65, paddingLeft: "1.2rem", margin: "6px 0 0 0" }}>
              <li>Rafailov et al. (2023). <i>Direct Preference Optimization: Your Language Model is Secretly a Reward Model</i>. <a href="https://arxiv.org/abs/2305.18290" target="_blank" rel="noreferrer">arXiv:2305.18290</a></li>
              <li>Hu et al. (2021). <i>LoRA: Low-Rank Adaptation of Large Language Models</i>. <a href="https://arxiv.org/abs/2106.09685" target="_blank" rel="noreferrer">arXiv:2106.09685</a></li>
              <li>Debenedetti et al. (2024). <i>AgentDojo: A Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses for LLM Agents</i>. <a href="https://arxiv.org/abs/2406.13352" target="_blank" rel="noreferrer">arXiv:2406.13352</a></li>
              <li>Zhan et al. (2024). <i>InjecAgent: Benchmarking Indirect Prompt Injections in Tool-Integrated LLM Agents</i>. <a href="https://arxiv.org/abs/2403.02691" target="_blank" rel="noreferrer">arXiv:2403.02691</a></li>
              <li>Wallace et al. (2024). <i>The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions</i>. <a href="https://arxiv.org/abs/2404.13208" target="_blank" rel="noreferrer">arXiv:2404.13208</a></li>
              <li>Cobbe et al. (2021). <i>Training Verifiers to Solve Math Word Problems (GSM8K)</i>. <a href="https://arxiv.org/abs/2110.14168" target="_blank" rel="noreferrer">arXiv:2110.14168</a></li>
            </ul>
            <p className="ar-muted" style={{ marginTop: 12, fontSize: 12.5 }}>
              <b>Compute &amp; credit accounting (competition credits; GPU cost estimated from measured runtime):</b>{" "}
              NVIDIA Brev ~2.1 H200-hrs (~$8.50 est., 3,766 s DPO + 6,105-episode vLLM eval); Modal ~1.2 GPU-hrs
              (~$4.50 est., Stage 1 K=3 rollouts + H100 GSM8K/IFEval retention); White Circle 470+ live provenance
              checks (231/231 oracle + 2-seed OOD E2E); Nebius 600 disjoint scenarios; OpenRouter 3-lab blind audit.
            </p>
          </Row>
        </Section>
      </article>

      <footer className="ar-footer">
        <div className="ar-bar-inner">
          <span>MershLab Research · {study.author} · December 2026</span>
          <Link to="/details">Technical Ledger →</Link>
        </div>
      </footer>
    </div>
  );
}
