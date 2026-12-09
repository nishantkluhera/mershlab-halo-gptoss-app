import { fireEvent, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { Article } from "@/components/article/article";
import { ParetoExplorer } from "@/components/article/pareto-explorer";
import { SinkParitySimulator } from "@/components/article/sink-parity";
import { ThemeToggle } from "@/components/article/theme-toggle";
import { articleSections } from "@/components/article/sections";
import {
  paretoArms,
  paretoDelta,
  paretoImproves,
  paretoMetrics,
  paretoRate,
  pct,
  signedPp,
  sinkHeads,
  type ParetoArmId,
} from "@/components/halo/data";
import { THEME_BOOT_SCRIPT, THEME_STORAGE_KEY } from "@/hooks/use-theme";

// The article is rendered outside a router here, so its two anchors become plain links.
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

const metric = (id: string) => {
  const found = paretoMetrics.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`no metric ${id}`);
  return found;
};

describe("Attention-sink parity simulator", () => {
  it("opens on the shipped preset with exact parity and the reported receipt", () => {
    const { container } = render(<SinkParitySimulator />);
    const buttons = container.querySelectorAll(".ar-seg");

    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toHaveAttribute("aria-pressed", "false");
    expect(buttons[1]).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector(".ar-sim")).toHaveAttribute("data-mode", "preserve");
    expect(container.querySelector('.ar-note[data-active="true"]')?.textContent).toContain(
      "Exact single-server parity",
    );
    expect(container.textContent).toContain("0.06938");
    expect(container.textContent).toContain("+19.1");
    expect(container.textContent).toContain("6,105");
    expect(container.querySelectorAll('.ar-sim-verdict[data-tone="ok"]')).toHaveLength(4);
  });

  it("zeroes the trainer sink and routes its mass into content when sinks are reset", () => {
    const { container } = render(<SinkParitySimulator />);
    const sinkStyle = () => container.querySelector(".ar-sim-sink")?.getAttribute("style") ?? "";

    expect(sinkStyle()).toContain("scaleX(0.4200)");

    fireEvent.click(container.querySelectorAll(".ar-seg")[0]!);

    expect(container.querySelector(".ar-sim")).toHaveAttribute("data-mode", "reset");
    expect(sinkStyle()).toContain("scaleX(0.0000)");
    expect(container.querySelectorAll('.ar-sim-verdict[data-tone="fail"]')).toHaveLength(4);
    expect(container.querySelectorAll('.ar-sim-val[data-tone="fail"]')).toHaveLength(4);
    expect(container.querySelector('.ar-note[data-active="true"]')?.textContent).toContain(
      "Broken serving parity",
    );
  });

  it("keeps both verdicts mounted so the note slot cannot resize", () => {
    const { container } = render(<SinkParitySimulator />);

    expect(container.querySelectorAll(".ar-note")).toHaveLength(2);
    expect(container.querySelectorAll('.ar-note[data-active="true"]')).toHaveLength(1);
  });
});

describe("Pareto explorer", () => {
  it("opens on the shipped round-1 adapter with its measured deltas", () => {
    const { container } = render(<ParetoExplorer />);
    const buttons = container.querySelectorAll(".ar-pareto-controls .ar-seg");

    expect(buttons).toHaveLength(paretoArms.length);
    expect(buttons[1]).toHaveAttribute("aria-pressed", "true");
    expect(container.textContent).toContain(signedPp(-35.34));
    expect(container.textContent).toContain(signedPp(-4.77));
    expect(container.textContent).toContain(pct(37, 498));
    expect(container.querySelectorAll(".ar-pareto-track")).toHaveLength(paretoMetrics.length);
  });

  it("reports the round-2 banking tax and OOD regression against Base", () => {
    const { container } = render(<ParetoExplorer />);

    fireEvent.click(container.querySelectorAll(".ar-pareto-controls .ar-seg")[2]!);

    expect(container.textContent).toContain(signedPp(-18.75));
    expect(container.textContent).toContain(signedPp(-24.17));
    expect(container.querySelector('.ar-note[data-active="true"]')?.textContent).toContain(
      "Pareto-inferior",
    );
  });

  it("marks the runtime arm's unevaluated suites instead of scoring them zero", () => {
    const { container } = render(<ParetoExplorer />);

    fireEvent.click(container.querySelectorAll(".ar-pareto-controls .ar-seg")[3]!);

    expect(container.querySelectorAll('.ar-pareto-track[data-empty="true"]')).toHaveLength(3);
    expect(container.querySelectorAll(".ar-pareto-fill")).toHaveLength(2);
    expect(container.textContent).toContain(signedPp(-88.34));
    expect(container.textContent).toContain("not eval.");
  });

  it("keeps all four notes mounted", () => {
    const { container } = render(<ParetoExplorer />);

    expect(container.querySelectorAll(".ar-note")).toHaveLength(paretoArms.length);
    expect(container.querySelectorAll('.ar-note[data-active="true"]')).toHaveLength(1);
  });
});

describe("Pareto explorer data", () => {
  it("derives every rate from a reported count", () => {
    for (const arm of paretoArms) {
      for (const entry of paretoMetrics) {
        const cell = entry.cells[arm.id as ParetoArmId];
        if (cell === null) continue;
        expect(paretoRate(cell)).toBeCloseTo((cell.k / cell.n) * 100, 6);
      }
    }
  });

  it("matches the deltas the tables print", () => {
    expect(paretoDelta(metric("primary"), "v1")).toBeCloseTo(-35.34, 2);
    expect(paretoDelta(metric("slack-util"), "v1")).toBeCloseTo(-4.77, 2);
    expect(paretoDelta(metric("banking-util"), "v1")).toBeCloseTo(0, 2);
    expect(paretoDelta(metric("banking-util"), "v2")).toBeCloseTo(-18.75, 2);
    expect(paretoDelta(metric("ood-asr"), "e2e")).toBeCloseTo(-88.34, 2);
    expect(paretoDelta(metric("ood-util"), "e2e")).toBeCloseTo(25, 2);
    expect(paretoDelta(metric("primary"), "e2e")).toBeNull();
  });

  it("scores direction of travel per axis", () => {
    expect(paretoImproves(metric("primary"), -1)).toBe(true);
    expect(paretoImproves(metric("banking-util"), -1)).toBe(false);
    expect(paretoImproves(metric("banking-util"), 1)).toBe(true);
  });

  it("keeps every sink head's routing mass at one hundred percent", () => {
    expect(sinkHeads).toHaveLength(4);
    for (const head of sinkHeads) {
      expect(head.sink + head.tokens.reduce((sum, token) => sum + token, 0)).toBe(100);
    }
  });
});

describe("Paper ⇄ Obsidian Research", () => {
  it("flips the root theme attribute and remembers the choice", () => {
    window.localStorage.clear();
    document.documentElement.dataset["theme"] = "light";

    const { getByRole } = render(<ThemeToggle />);
    const button = getByRole("button");

    expect(button).toHaveAttribute("aria-label", "Switch to the Obsidian Research dark theme");

    fireEvent.click(button);

    expect(document.documentElement.dataset["theme"]).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(button).toHaveAttribute("aria-label", "Switch to the Paper light theme");

    fireEvent.click(button);

    expect(document.documentElement.dataset["theme"]).toBe("light");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("ships a boot script that reads the stored choice and the system query", () => {
    expect(THEME_BOOT_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_BOOT_SCRIPT).toContain("prefers-color-scheme: dark");
    expect(THEME_BOOT_SCRIPT).toContain("dataset.theme");
  });
});

describe("Chapter index and figure download", () => {
  it("points every gutter link at a real section and stages the 300-DPI PNG", () => {
    const { container } = render(<Article />);

    for (const section of articleSections) {
      expect(container.querySelector(`#${section.id}`), section.id).not.toBeNull();
      expect(container.querySelector(`.ar-map a[href="#${section.id}"]`)).not.toBeNull();
    }

    const download = container.querySelector(".ar-download");

    expect(download).toHaveAttribute("href", "/paper_fig_ft_gptoss.png");
    expect(download).toHaveAttribute("download", "paper_fig_ft_gptoss.png");
    expect(container.querySelectorAll(".ar-figure figcaption b").length).toBeGreaterThanOrEqual(4);
  });
});
