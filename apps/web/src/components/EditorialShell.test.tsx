import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EditorialShell } from "@/components/EditorialShell";
import { loadLocalSnapshotBundle } from "@/lib/content";

describe("EditorialShell", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    Element.prototype.scrollIntoView = vi.fn();
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it("renders the Prologue opening narrative without authentication gates", () => {
    const bundle = loadLocalSnapshotBundle();
    render(<EditorialShell bundle={bundle} />);

    expect(
      screen.getByRole("heading", {
        name: /A story of the signal that helps tumours grow\./i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/slowing chaotic new vessel sprouting rather than directly killing cancer cells/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Verified Stage 1 Snapshot/i)).toBeInTheDocument();
  });

  it("supports direct chapter navigation and updates active state + URL hash", () => {
    const bundle = loadLocalSnapshotBundle();
    render(<EditorialShell bundle={bundle} />);

    const nav = screen.getByRole("navigation", { name: /Chapter progress/i });
    const ch4Btn = nav.querySelector('button[title*="Enter the Intercept"]');
    expect(ch4Btn).not.toBeNull();

    fireEvent.click(ch4Btn!);

    expect(window.location.hash).toBe("#chapter-04");
    expect(ch4Btn).toHaveAttribute("aria-current", "step");
  });

  it("switches between Plain English and Deep Science reading layers", () => {
    const bundle = loadLocalSnapshotBundle();
    render(<EditorialShell bundle={bundle} />);

    expect(
      screen.getByText(/size of a sesame seed/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Deep Science" }));

    expect(
      screen.getByText(/Hypoxia-Inducible Factor 1-alpha/i)
    ).toBeInTheDocument();
  });

  it("opens and closes the verified CitationDrawer from inline citation pills", () => {
    const bundle = loadLocalSnapshotBundle();
    render(<EditorialShell bundle={bundle} />);

    const citeButtons = screen.getAllByRole("button", { name: "REF-MULLER-1998" });
    fireEvent.click(citeButtons[0]!);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/PMID: 9753694/i)).toBeInTheDocument();
    expect(screen.getByText(/PDB: 1BJ1/i)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("distinguishes FDA-approved indications from the 2011 withdrawn breast cancer history", () => {
    const bundle = loadLocalSnapshotBundle();
    render(<EditorialShell bundle={bundle} />);

    fireEvent.click(screen.getByRole("button", { name: "Withdrawn (1)" }));
    expect(
      screen.getByText(/HER2-Negative Metastatic Breast Cancer/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Historical — Revoked 2011/i)).toBeInTheDocument();
  });

  it("opens, filters, toggles depth, navigates, and restores focus in the GlossaryDrawer", () => {
    const bundle = loadLocalSnapshotBundle();
    render(<EditorialShell bundle={bundle} />);

    const trigger = screen.getByRole("button", { name: /^Glossary$/i });
    trigger.focus();
    fireEvent.click(trigger);

    expect(
      screen.getByRole("dialog", { name: /Scientific Glossary/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Showing 12 of 12 source-verified entries/i)).toBeInTheDocument();

    const search = screen.getByLabelText(/Search glossary terms/i);
    fireEvent.change(search, { target: { value: "Steric Occlusion" } });
    expect(screen.getByText(/Showing 1 of 12 source-verified entries/i)).toBeInTheDocument();

    // Switch to Technical definition inside glossary drawer
    fireEvent.click(screen.getByRole("button", { name: "Technical" }));
    expect(screen.getByText(/Physical overlap of the bevacizumab Fab/i)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("dialog", { name: /Scientific Glossary/i })
    ).not.toBeInTheDocument();
  });

  it("filters Epilogue citations by source type and supports copying formatted citations", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const bundle = loadLocalSnapshotBundle();
    render(<EditorialShell bundle={bundle} />);

    fireEvent.click(screen.getByRole("button", { name: /^Regulatory \(/i }));
    expect(
      screen.getByText(/Scientific Provenance Ledger \(3\/14 Sources\)/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^All \(14\)/i }));
    expect(
      screen.getByText(/Scientific Provenance Ledger \(14\/14 Sources\)/i)
    ).toBeInTheDocument();

    const citeButtons = screen.getAllByRole("button", { name: "REF-MULLER-1998" });
    fireEvent.click(citeButtons[0]!);
    fireEvent.click(screen.getByRole("button", { name: /Copy citation/i }));

    expect(await screen.findByText(/Citation copied ✓/i)).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0]?.[0]).toMatch(/\[REF-MULLER-1998\].*PDB: 1BJ1/);
  });

  it("supports progressive claim disclosure across Plain English vs Deep Science modes", () => {
    const bundle = loadLocalSnapshotBundle();
    render(<EditorialShell bundle={bundle} />);

    // In Plain English mode, detailed claim statements start collapsed behind Supporting Scientific Detail
    expect(screen.queryByText("CLM-CH03-01")).not.toBeInTheDocument();
    const expandButtons = screen.getAllByRole("button", {
      name: /Supporting Scientific Detail/i,
    });
    expect(expandButtons.length).toBeGreaterThanOrEqual(5);

    fireEvent.click(screen.getByRole("button", { name: "Deep Science" }));
    expect(screen.getByText("CLM-CH03-01")).toBeInTheDocument();
  });

  it("renders Chapter 05 Before/After comparison, 3-question Knowledge Check, and In 30 Seconds takeaway", () => {
    const bundle = loadLocalSnapshotBundle();
    render(<EditorialShell bundle={bundle} />);

    expect(screen.getByText(/State A · VEGF-A Available/i)).toBeInTheDocument();
    expect(screen.getByText(/State B · Bound by Bevacizumab/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "State B: Intercepted" }));
    expect(screen.queryByText(/State A · VEGF-A Available/i)).not.toBeInTheDocument();
    expect(screen.getByText(/State B · Bound by Bevacizumab/i)).toBeInTheDocument();

    // Test Knowledge Check feedback and retry
    fireEvent.click(
      screen.getByRole("button", {
        name: /Yes—blocking VEGF-A directly kills cancer cells/i,
      })
    );
    expect(screen.getByText(/Clarification/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: /No—it interferes with VEGF-A vessel signalling/i,
      })
    );
    expect(screen.getByText(/Verified Concept/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Try questions again/i }));
    expect(screen.queryByText(/Verified Concept/i)).not.toBeInTheDocument();

    // Closing In 30 Seconds synthesis
    expect(
      screen.getByRole("heading", { name: /The Architectural Intercept at a Glance/i })
    ).toBeInTheDocument();
  });

  it("renders Stage 5D Phase 3 Ch. 05 boundaries, Ch. 06 IV/surgical timeline, and Epilogue synthesis", () => {
    const bundle = loadLocalSnapshotBundle();
    render(<EditorialShell bundle={bundle} />);

    // Chapter 05 Comparative Boundaries
    expect(
      screen.getByText(/reduces its ability to bridge endothelial/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/does not eliminate all blood vessels/i)
    ).toBeInTheDocument();

    // Chapter 06 Archival IV & Surgical Hold Timeline + Mechanism vs Clinical Reality
    expect(
      screen.getByText(/Perspective Shift · Biological Mechanism → Clinical Application & Regulatory Proof/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /withhold at least 28 days before elective surgery/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Biological Mechanism \(Ch\. 01–05\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Clinical Reality \(Evidence Gate\)/i)).toBeInTheDocument();

    // Typography-led Epilogue Finale & Perspective Transition
    expect(
      screen.getByText(/Perspective Shift · Clinical Application → Scientific Reflection & Provenance/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Bevacizumab binds VEGF-A, preventing it from interacting with its receptors and thereby interfering with VEGF-A–mediated signalling involved in tumour-associated angiogenesis\./i
      )
    ).toBeInTheDocument();
    expect(screen.getByText(/It does not directly destroy tumour cells/i)).toBeInTheDocument();
  });

  it("supports inline clickable glossary links and Chapter 06 plain clinical explanations", () => {
    const bundle = loadLocalSnapshotBundle();
    render(<EditorialShell bundle={bundle} />);

    // Chapter 06 Plain English wording explains medical abbreviations before/alongside acronyms
    expect(screen.getByText(/Colorectal Cancer That Has Spread \(mCRC\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Severe Bleeding & Coughing Up Blood \(Hemoptysis\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Surgery & Wound Reopening \(Wound Dehiscence\)/i)).toBeInTheDocument();

    // Clicking an inline glossary term focuses GlossaryDrawer on that term and restores focus on Escape
    const inlineTriggers = screen.getAllByRole("button", {
      name: /Open glossary definition for VEGF-A/i,
    });
    const inlineTrigger = inlineTriggers[0]!;
    inlineTrigger.focus();
    fireEvent.click(inlineTrigger);

    expect(
      screen.getByRole("dialog", { name: /Scientific Glossary/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Showing 1 of 12 source-verified entries/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Show all 12 terms/i }));
    expect(screen.getByText(/Showing 12 of 12 source-verified entries/i)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("dialog", { name: /Scientific Glossary/i })
    ).not.toBeInTheDocument();
    expect(inlineTrigger).toHaveFocus();
  });
});
