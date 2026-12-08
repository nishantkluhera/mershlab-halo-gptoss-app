import { act, fireEvent, render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PipelineSchematic, ResultsDotPlot } from "@/components/article/figures";
import { CopyButton } from "@/components/publication/primitives";
import { wilsonInterval } from "@/components/halo/data";
import { setActiveNote, useActiveNote } from "@/hooks/use-active-note";

// jsdom ships no IntersectionObserver, so these tests also cover the no-observer
// fallback: figures must render in their finished state, never hidden.
describe("Sink-preserving pipeline schematic", () => {
  it("starts in its drawn state when no observer is available", () => {
    const { container } = render(<PipelineSchematic />);

    expect(container.querySelector(".ar-pipeline-h")).toHaveAttribute("data-motion", "drawn");
    expect(container.querySelector(".ar-pipeline-v")).toHaveAttribute("data-motion", "drawn");
  });

  it("keeps every technical note mounted so selecting a stage cannot shift layout", () => {
    const { container } = render(<PipelineSchematic />);

    expect(container.querySelectorAll(".ar-stage-note")).toHaveLength(5);
    expect(container.querySelectorAll('.ar-stage-note[data-active="true"]')).toHaveLength(1);
  });

  it("lights the selected stage, its outgoing arrow and its note", () => {
    const { container } = render(<PipelineSchematic />);
    const stage = container.querySelector<SVGGElement>('.ar-pipeline-h [data-stage="1"]');

    expect(stage).not.toBeNull();
    fireEvent.click(stage!);

    expect(stage).toHaveAttribute("data-active", "true");
    expect(stage).toHaveAttribute("aria-pressed", "true");
    const lit = container.querySelectorAll(".ar-pipeline-h .ar-edge.is-lit");
    expect(lit).toHaveLength(1);
    expect(lit[0]).toHaveAttribute("marker-end", "url(#ar-arrow-lit)");
    expect(container.querySelector('.ar-stage-note[data-active="true"]')?.textContent).toContain(
      "Live White Circle",
    );
  });
});

describe("Wilson interval dot plot", () => {
  it("cross-highlights one row and reports its exact count and bounds", () => {
    const { container } = render(<ResultsDotPlot />);
    const rows = container.querySelectorAll(".ar-plot-row");
    const readout = container.querySelector(".ar-plot-readout");
    const [lo, hi] = wilsonInterval(213, 498);

    expect(rows).toHaveLength(8);
    expect(container.querySelector(".ar-plot")).toHaveAttribute("data-motion", "drawn");

    fireEvent.mouseOver(rows[0]!);
    expect(rows[0]).toHaveAttribute("data-active", "true");
    expect(rows[1]).toHaveAttribute("data-active", "false");
    expect(container.querySelector(".ar-plot")).toHaveAttribute("data-hover", "true");
    expect(readout?.textContent).toContain("213/498");
    expect(readout?.textContent).toContain(`${lo.toFixed(2)}%`);
    expect(readout?.textContent).toContain(`${hi.toFixed(2)}%`);

    fireEvent.mouseOut(rows[0]!);
    expect(rows[0]).toHaveAttribute("data-active", "false");
    expect(readout?.textContent).toContain("Hover or focus a row");
  });
});

describe("Margin note pairing", () => {
  function Probe() {
    const active = useActiveNote();
    return <span data-testid="active">{active ?? "none"}</span>;
  }

  it("carries one shared active note between the reference and the sidenote", () => {
    const { getByTestId } = render(<Probe />);

    expect(getByTestId("active").textContent).toBe("none");
    act(() => setActiveNote("n4"));
    expect(getByTestId("active").textContent).toBe("n4");
    act(() => setActiveNote(null));
    expect(getByTestId("active").textContent).toBe("none");
  });
});

describe("Copy control", () => {
  it("moves from Copy to Copied in a fixed-width label box", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const { container } = render(<CopyButton text="vllm serve x" label="Copy serve command" />);
    const button = container.querySelector("button");

    expect(button?.textContent).toBe("Copy");
    expect(container.querySelector(".copy-label")).not.toBeNull();

    fireEvent.click(button!);
    await waitFor(() => expect(button?.textContent).toBe("Copied"));

    expect(writeText).toHaveBeenCalledWith("vllm serve x");
    expect(container.querySelector('[data-state="copied"]')).not.toBeNull();
  });
});
