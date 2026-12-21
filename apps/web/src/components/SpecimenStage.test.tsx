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

  it("displays explicit Fab-12 vs Full IgG1 and sequence composition context in Chapter 04", () => {
    mockMatchMedia(true);
    const bundle = loadLocalSnapshotBundle();
    const ch4 = bundle.chapters.find((c) => c.chapter_id === "chapter-04")!;
    render(<SpecimenStage activeChapter={ch4} mechanismSteps={bundle.mechanismSteps} />);

    expect(
      screen.getByText(/amino-acid sequence composition across the full IgG1/i)
    ).toBeInTheDocument();
  });

  it("renders PrologueTissueEnvironment controls and contextual oxygen gradient states", () => {
    mockMatchMedia(false);
    const bundle = loadLocalSnapshotBundle();
    const prologue = bundle.chapters.find((c) => c.chapter_id === "prologue")!;
    render(
      <PrologueSection
        chapter={prologue}
        readingDepth="plain"
        citationById={bundle.citationById}
        onBegin={vi.fn()}
        onSelectCitation={vi.fn()}
      />
    );

    expect(
      screen.getByLabelText(/Tissue-level cross-section illustrating spatial oxygen diffusion gradient/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/~1–2 mm illustrative threshold, not a universal biological constant/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /> ~1–2 mm \(Hypoxic Core\)/i }));
    expect(
      screen.getByRole("button", { name: /> ~1–2 mm \(Hypoxic Core\)/i })
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("renders VegfaMolecularPortrait in Chapter 01 using experimental PDB 1BJ1 V/W chains with plain/deep disclosure", () => {
    mockMatchMedia(false);
    const bundle = loadLocalSnapshotBundle();
    const ch1 = bundle.chapters.find((c) => c.chapter_id === "chapter-01")!;
    const { rerender } = render(
      <SpecimenStage
        activeChapter={ch1}
        mechanismSteps={bundle.mechanismSteps}
        readingDepth="plain"
      />
    );

    expect(
      screen.getByLabelText(/Molecular specimen portrait of experimental PDB 1BJ1 VEGF-A homodimer chains V and W/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/VEGF-A Matched-Pair Signal \(from PDB 1BJ1 Complex\)/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/2\.40 Å Experimental Core/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pole A" }));
    expect(
      screen.getByText(/Pole A · Left Receptor-Docking End/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pole B" }));
    expect(
      screen.getByText(/Pole B · Opposite Receptor-Docking End/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /VEGF121 \(Freely Diffusible\)/i }));
    expect(
      screen.getByText(/VEGF165 and VEGF121 are two versions of the same signal/i)
    ).toBeInTheDocument();

    rerender(
      <SpecimenStage
        activeChapter={ch1}
        mechanismSteps={bundle.mechanismSteps}
        readingDepth="deep"
      />
    );
    expect(
      screen.getByText(/Pole B · Opposite Receptor-Binding Surface/i)
    ).toBeInTheDocument();
  });

  it("renders EndothelialMembraneScene in Chapter 02 with VEGFR-2 (KDR) and VEGFR-1 (Flt-1) inspection & arrow keys", () => {
    mockMatchMedia(false);
    const bundle = loadLocalSnapshotBundle();
    const ch2 = bundle.chapters.find((c) => c.chapter_id === "chapter-02")!;
    render(
      <SpecimenStage
        activeChapter={ch2}
        mechanismSteps={bundle.mechanismSteps}
        readingDepth="deep"
      />
    );

    expect(
      screen.getByLabelText(/phospholipid bilayer separating extracellular fluid from intracellular cytoplasm/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Scale Switch → Endothelial Surface Cutaway/i)
    ).toBeInTheDocument();

    const kdrBtn = screen.getByRole("button", { name: "VEGFR-2 (KDR)" });
    fireEvent.click(kdrBtn);
    expect(kdrBtn).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByText(/VEGFR-2 \(KDR \/ Flk-1\) — Principal Angiogenic Signalling Mediator/i)
    ).toBeInTheDocument();

    // Verify ArrowRight cycles focus state to VEGFR-1 (Flt-1)
    const group = screen.getByRole("group", { name: /Select endothelial membrane receptor/i });
    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "VEGFR-1 (Flt-1)" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(
      screen.getByText(/VEGFR-1 \(Flt-1\) — High-Affinity Regulatory Modulator & Decoy/i)
    ).toBeInTheDocument();
  });

  it("renders IntracellularCascadeScene in Chapter 03 with Plain English hierarchy and Deep Science branch toggle", () => {
    mockMatchMedia(false);
    const bundle = loadLocalSnapshotBundle();
    const ch3 = bundle.chapters.find((c) => c.chapter_id === "chapter-03")!;
    const { rerender } = render(
      <SpecimenStage
        activeChapter={ch3}
        mechanismSteps={bundle.mechanismSteps}
        readingDepth="plain"
      />
    );

    expect(
      screen.getByLabelText(/Intracellular VEGFR-2 biochemical signalling cascade splitting phosphorylation/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Scale Switch → Inside the Blood Vessel Cell/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Cell Growth \(Multiply\)/i }));
    expect(screen.getByText(/Cell Growth Pathway/i)).toBeInTheDocument();
    expect(screen.getByText(/encourages cells to divide and multiply/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Cell Survival \(Stay Alive\)/i }));
    expect(screen.getByText(/Cell Survival Pathway/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Vessel Response \(Leak\)/i }));
    expect(screen.getByText(/Vessel Response & Leak Pathway/i)).toBeInTheDocument();

    // Switch to Deep Science reading depth to confirm Tyr951 / TSAd / VE-cadherin deep annotation appears
    rerender(
      <SpecimenStage
        activeChapter={ch3}
        mechanismSteps={bundle.mechanismSteps}
        readingDepth="deep"
      />
    );
    expect(screen.getByText(/Scale Switch → Intracellular Cytoplasm/i)).toBeInTheDocument();
    expect(screen.getByText(/Phospho-Tyr951 recruits TSAd to activate Src/i)).toBeInTheDocument();
  });
});
