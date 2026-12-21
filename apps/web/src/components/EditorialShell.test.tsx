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
});
