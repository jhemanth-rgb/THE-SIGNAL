import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PrologueSection } from "@/components/PrologueSection";
import { computeSignalBalance, SpecimenStage } from "@/components/SpecimenStage";
import { loadLocalSnapshotBundle } from "@/lib/content";

function mockMatchMedia(reducedMotion: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: reducedMotion && query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("Stage 3.1 Autonomous Experience & PDB 1BJ1 Fallback", () => {
  beforeEach(() => {
    mockMatchMedia(false);
  });

  it("starts autonomously alive on initial load without clicking Play, and honors explicit Pause", () => {
    const bundle = loadLocalSnapshotBundle();
    const prologue = bundle.chapters.find((c) => c.chapter_id === "prologue")!;
    const { container } = render(
      <PrologueSection
        chapter={prologue}
        readingDepth="plain"
        citationById={bundle.citationById}
        onBegin={vi.fn()}
        onSelectCitation={vi.fn()}
      />
    );

    expect(screen.getByText(/Live · Auto-Playing/i)).toBeInTheDocument();
    const stageWrapper = container.querySelector('[data-animating]');
    expect(stageWrapper).toHaveAttribute("data-animating", "true");

    // Visitor clicks Pause — explicit pause must hold
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(screen.getByText(/Paused/i)).toBeInTheDocument();
    expect(stageWrapper).toHaveAttribute("data-animating", "false");

    // Visitor resumes with Play
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    expect(screen.getByText(/Live · Auto-Playing/i)).toBeInTheDocument();
    expect(stageWrapper).toHaveAttribute("data-animating", "true");
  });

  it("suppresses autonomous motion cleanly when prefers-reduced-motion is enabled", () => {
    mockMatchMedia(true);
    const bundle = loadLocalSnapshotBundle();
    const prologue = bundle.chapters.find((c) => c.chapter_id === "prologue")!;
    const { container } = render(
      <PrologueSection
        chapter={prologue}
        readingDepth="plain"
        citationById={bundle.citationById}
        onBegin={vi.fn()}
        onSelectCitation={vi.fn()}
      />
    );

    expect(screen.getByText(/Reduced Motion/i)).toBeInTheDocument();
    const stageWrapper = container.querySelector('[data-animating]');
    expect(stageWrapper).toHaveAttribute("data-animating", "false");
  });

  it("renders PDB 1BJ1 2D fallback cleanly when WebGL is unavailable and distinguishes schematic overlays", () => {
    mockMatchMedia(true);
    const bundle = loadLocalSnapshotBundle();
    const ch4 = bundle.chapters.find((c) => c.chapter_id === "chapter-04")!;
    render(<SpecimenStage activeChapter={ch4} mechanismSteps={bundle.mechanismSteps} />);

    expect(screen.getByText(/2D STRUCTURAL PROJECTION:/i)).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: /2D projection of experimental PDB 1BJ1 coordinates/i,
      })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Interface (<4.5 Å)" }));
    expect(screen.getByText(/38 VEGF-A residues · 46 Fab residues/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "VEGFR-2 Overlap (Schematic)" }));
    expect(
      screen.getByText(/SCHEMATIC VEGFR-2 STERIC OVERLAP ZONE \(NOT IN PDB 1BJ1\)/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Full IgG1 Fc (Schematic)" }));
    expect(
      screen.getByText(/SCHEMATIC IgG1 HINGE \/ Fc \(ABSENT IN PDB 1BJ1\)/i)
    ).toBeInTheDocument();
  });

  it("supports Play/Pause, Replay, Reset, and Signal Balance educational controls in Chapter 05", () => {
    const bundle = loadLocalSnapshotBundle();
    const ch5 = bundle.chapters.find((c) => c.chapter_id === "chapter-05")!;
    render(<SpecimenStage activeChapter={ch5} mechanismSteps={bundle.mechanismSteps} />);

    expect(
      screen.getByText(/Educational illustration only \(not clinical dosing or guaranteed tumour starvation\)/i)
    ).toBeInTheDocument();

    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "90" } });
    expect(screen.getByText(/High VEGF-A Intercept:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByText(/Transient Normalization Window/i)).toBeInTheDocument();
  });

  it("computes bounded educational Signal Balance metrics (never zeroing receptor activity)", () => {
    const low = computeSignalBalance(0, "tumour_excess");
    const high = computeSignalBalance(100, "tumour_excess");
    expect(low.freeVegfaPct).toBeGreaterThan(high.freeVegfaPct);
    expect(high.vegfr2Pct).toBeGreaterThan(0);
  });
});
