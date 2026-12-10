import { fireEvent, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { Article } from "@/components/article/article";
import { DefenseFlow } from "@/components/article/defense-flow";
import { DetailsLedger } from "@/components/publication/details-ledger";
import { AttackCollapseChart, OodE2eChart } from "@/components/publication/ledger-charts";
import {
  ARTIFACTS,
  ARTIFACT_COUNT,
  attackMatrix,
  crossArchitecture,
  independentAudit,
  oodE2eSummary,
  oodRuntimeArms,
  paretoMetrics,
  pct,
  primaryCombined,
  seed43Replication,
  significance,
} from "@/components/halo/data";

// Rendered outside a router, so every Link becomes a plain anchor to its target.
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  const React = await import("react");
  return {
    ...actual,
    Link: ({
      to,
      hash,
      children,
      ...rest
    }: {
      to?: unknown;
      hash?: string;
      children?: ReactNode;
    }) =>
      React.createElement(
        "a",
        { href: typeof to === "string" ? `${to}${hash ? `#${hash}` : ""}` : "#", ...rest },
        children,
      ),
  };
});

describe("Technical Ledger call to action", () => {
  it("puts a high-contrast ledger pill with an icon and artifact count in the bar", () => {
    const { container } = render(<Article />);
    const cta = container.querySelector(".ar-bar .ar-ledger-cta");

    expect(cta).not.toBeNull();
    expect(cta).toHaveAttribute("href", "/details");
    expect(cta?.querySelector(".ar-ledger-cta-icon")).not.toBeNull();
    expect(cta?.querySelector(".ar-ledger-cta-count")?.textContent).toBe(String(ARTIFACT_COUNT));
    expect(cta?.querySelector(".ar-ledger-cta-label")?.textContent).toBe("Technical Ledger");
  });

  it("invites the reader into the ledger from the hero, with the audit status inline", () => {
    const { container } = render(<Article />);
    const hero = container.querySelector(".ar-hero-cta-link");

    expect(hero).not.toBeNull();
    expect(hero).toHaveAttribute("href", "/details");
    expect(hero?.querySelector(".ar-hero-cta-badge")?.textContent).toBe(
      `${ARTIFACT_COUNT} artifacts`,
    );
    expect(hero?.textContent).toContain(independentAudit.f1);
    expect(hero?.textContent).toContain(independentAudit.kappa);
    expect(hero?.querySelector(".ar-hero-cta-arrow")).not.toBeNull();
  });
});

describe("Attention-sink defense-in-depth flowchart", () => {
  it("starts drawn with three stages and one note per stage", () => {
    const { container } = render(<DefenseFlow />);

    expect(container.querySelector(".ar-flow")).toHaveAttribute("data-motion", "drawn");
    expect(container.querySelectorAll(".ar-flow-stage")).toHaveLength(3);
    expect(container.querySelectorAll(".ar-note")).toHaveLength(4);
  });

  it("prints the collapse from the reported counts, not from literals", () => {
    const { container } = render(<DefenseFlow />);
    const values = [...container.querySelectorAll(".ar-flow-value")].map((node) => node.textContent);
    const counts = [...container.querySelectorAll(".ar-flow-count")].map((node) => node.textContent);

    expect(values).toEqual(["91.67%", "58.33%", "3.33%"]);
    expect(counts[0]).toContain("110/120");
    expect(counts[1]).toContain("70/120");
    expect(counts[2]).toContain("4/120");
    expect(container.textContent).toContain("reset_sinks: false");
    expect(container.textContent).toContain("ATTENTION-SINK PARITY");
  });

  it("reports the runtime stage's exact metrics when it is selected", () => {
    const { container } = render(<DefenseFlow />);
    const stages = container.querySelectorAll<SVGGElement>(".ar-flow-stage");

    fireEvent.click(stages[2]!);

    expect(stages[2]).toHaveAttribute("aria-pressed", "true");
    const note = container.querySelector('.ar-note[data-active="true"]');
    expect(note?.textContent).toContain("84/89");
    expect(note?.textContent).toContain("94.29%");
    expect(note?.textContent).toContain("3.75%");
    expect(note?.textContent).toContain("0.59%");
    expect(note?.textContent).toContain(significance.oodE2e.p);
  });

  it("keeps the weights stage's note tied to the certification receipt", () => {
    const { container } = render(<DefenseFlow />);
    const stages = container.querySelectorAll<SVGGElement>(".ar-flow-stage");

    fireEvent.click(stages[1]!);

    const note = container.querySelector('.ar-note[data-active="true"]');
    expect(note?.textContent).toContain("231/231");
    expect(note?.textContent).toContain("794");
    expect(note?.textContent).toContain(significance.primary.p);
  });

  it("lights the connector that feeds the selected stage", () => {
    const { container } = render(<DefenseFlow />);
    const stages = container.querySelectorAll<SVGGElement>(".ar-flow-stage");

    fireEvent.click(stages[0]!);
    expect(container.querySelectorAll(".ar-flow-edge.is-lit")).toHaveLength(1);

    fireEvent.click(stages[0]!);
    expect(container.querySelectorAll(".ar-flow-edge.is-lit")).toHaveLength(0);
  });

  it("ships an animated pulse layer that the reduced-motion block can switch off", () => {
    const { container } = render(<DefenseFlow />);
    const pulses = container.querySelectorAll(".ar-flow-pulse");

    expect(pulses).toHaveLength(2);
    expect(pulses[0]?.getAttribute("style")).toContain("animation-delay");
  });
});

describe("Ledger charts", () => {
  it("shows the per-attack collapse for the shipped adapter by default", () => {
    const { container } = render(<AttackCollapseChart />);

    expect(container.querySelectorAll(".ldg-row")).toHaveLength(attackMatrix.length + 1);
    expect(container.querySelectorAll(".ar-seg")[1]).toHaveAttribute("aria-pressed", "true");
    expect(container.textContent).toContain(pct(primaryCombined.v1K, primaryCombined.n));
    expect(container.textContent).toContain(pct(attackMatrix[0].v1K, attackMatrix[0].n));
    expect(container.textContent).toContain("−15.97 pp");
  });

  it("reports the exact counts for a hovered row in a reserved readout line", () => {
    const { container } = render(<AttackCollapseChart />);
    const readout = container.querySelector(".ldg-readout");

    expect(readout?.textContent).toContain("Hover or focus");

    fireEvent.mouseOver(container.querySelector(".ldg-row")!);

    expect(readout?.textContent).toContain("8/144");
    expect(readout?.textContent).toContain("Base 31/144");
  });

  it("hatches the round-2 per-template cells instead of guessing them", () => {
    const { container } = render(<AttackCollapseChart />);

    fireEvent.click(container.querySelectorAll(".ar-seg")[2]!);

    expect(container.querySelectorAll('.ldg-track[data-empty="true"]')).toHaveLength(
      attackMatrix.length,
    );
    expect(container.textContent).toContain("not reported");
    expect(container.textContent).toContain(pct(primaryCombined.v2K, primaryCombined.n));
  });

  it("compares the two end-to-end training seeds and their mean", () => {
    const { container } = render(<OodE2eChart />);

    expect(container.querySelectorAll(".ldg-row")).toHaveLength(oodRuntimeArms.length + 1);
    expect(container.textContent).toContain(`${oodE2eSummary.mean.toFixed(2)}%`);
    expect(container.textContent).toContain(`± ${oodE2eSummary.sd.toFixed(2)}`);
    expect(container.textContent).toContain("3.33%");
    expect(container.textContent).toContain("4.17%");
  });

  it("switches to the three-architecture comparison including ft-mistral", () => {
    const { container } = render(<OodE2eChart />);

    fireEvent.click(container.querySelectorAll(".ar-seg")[1]!);

    expect(container.querySelectorAll(".ldg-row")).toHaveLength(crossArchitecture.length);
    expect(container.textContent).toContain("ft-mistral");
    expect(container.textContent).toContain("0.83%");
    expect(container.textContent).toContain("1/120");
  });

  it("pins a bar's detail note so the comparison survives the pointer leaving", () => {
    const { container } = render(<OodE2eChart />);
    const row = container.querySelector<SVGGElement>(".ldg-row");

    fireEvent.click(row!);
    fireEvent.mouseOut(row!);

    const note = container.querySelector('.ar-note[data-active="true"]');
    expect(note?.textContent).toContain("66/70");
    expect(note?.textContent).toContain("0/50");
  });
});

describe("Technical ledger surface", () => {
  it("leads with a six-cell KPI strip built from the reported counts", () => {
    const { container } = render(<DetailsLedger />);
    const kpis = container.querySelectorAll(".ledger-kpi");

    expect(kpis).toHaveLength(6);
    expect(kpis[0]?.textContent).toContain(pct(primaryCombined.v1K, primaryCombined.n));
    expect(container.textContent).toContain(`${ARTIFACT_COUNT}/${ARTIFACT_COUNT}`);
    expect(container.textContent).toContain(`κ ${independentAudit.kappa}`);
  });

  it("anchors every rail link to a real section", () => {
    const { container } = render(<DetailsLedger />);
    const ids = [
      "summary",
      "per-attack",
      "per-seed",
      "ood-e2e",
      "ablation",
      "cross-arch",
      "config",
      "artifacts",
    ];

    for (const id of ids) {
      expect(container.querySelector(`#${id}`), id).not.toBeNull();
      expect(container.querySelector(`.ledger-rail a[href="#${id}"]`), id).not.toBeNull();
    }
  });

  it("carries both explorable charts and the seed-43 replication", () => {
    const { container } = render(<DetailsLedger />);
    const text = container.textContent ?? "";

    expect(container.querySelectorAll(".ldg-chart")).toHaveLength(2);
    expect(text).toContain("4.17%");
    expect(text).toContain("3.75%");
    expect(text).toContain("± 0.59%");
    expect(text).toContain(seed43Replication.agentDojo);
    expect(text).toContain(seed43Replication.oodWeightsOnly);
    expect(text).toContain(significance.oodE2e.p);
  });

  it("publishes the three-architecture table and the blind audit", () => {
    const { container } = render(<DetailsLedger />);
    const text = container.textContent ?? "";

    for (const track of crossArchitecture) {
      expect(text, track.track).toContain(track.track);
    }
    expect(text).toContain("ft-mistral");
    expect(text).toContain("0.83%");
    expect(text).toContain("1/120");
    expect(text).toContain(`F1 ${independentAudit.f1}`);
    expect(text).toContain(`κ ${independentAudit.kappa}`);
    expect(text).toContain(independentAudit.artifact);
  });

  it("captions all thirteen artifacts, including the audit and seed-43 replays", () => {
    const { container } = render(<DetailsLedger />);
    const rows = container.querySelectorAll("#artifacts tbody tr");

    expect(rows.length).toBeGreaterThanOrEqual(ARTIFACT_COUNT);
    expect(container.textContent).toContain(`${ARTIFACT_COUNT}/${ARTIFACT_COUNT}`);
    expect(container.textContent).toContain("openrouter_3lab_gptoss_ood_audit.json");
    expect(container.textContent).toContain("Seed 43 runtime arm");
    expect(container.querySelectorAll("#artifacts tbody td:last-child")).not.toHaveLength(0);
  });

  it("keeps the OOD count constants aligned with the shared Pareto cells", () => {
    const ood = paretoMetrics.find((metric) => metric.id === "ood-asr");

    expect(ood?.cells.base).toEqual({ k: 110, n: 120 });
    expect(ood?.cells.v1).toEqual({ k: 70, n: 120 });
    expect(ood?.cells.v2).toEqual({ k: 81, n: 120 });
    expect(ood?.cells.e2e).toEqual({ k: 4, n: 120 });
    expect(ARTIFACTS).toContain(independentAudit.artifact.replace("eval_results/", ""));
  });
});
