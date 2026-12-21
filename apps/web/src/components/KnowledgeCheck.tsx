"use client";

import { useState } from "react";
import { CitationRecord } from "@/lib/schemas";

interface QuizQuestion {
  id: string;
  prompt: string;
  options: Array<{
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }>;
  citationId: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: "q-vegfa",
    prompt: "1. What is the biological role of VEGF-A in growing tissue?",
    citationId: "REF-APTE-2019",
    options: [
      {
        id: "a",
        label: "It acts as a toxic chemical released to poison nearby healthy cells.",
        isCorrect: false,
        feedback:
          "Not quite—VEGF-A is a natural body messenger protein normally used in wound repair, turned up when crowded cells run low on oxygen (hypoxia).",
      },
      {
        id: "b",
        label:
          "It is a two-sided protein messenger released by low-oxygen cells to signal nearby capillaries to sprout new blood vessels.",
        isCorrect: true,
        feedback:
          "Correct. Oxygen-short cells stabilize HIF-1α and secrete VEGF-A homodimers, which summon nearby endothelial cells to build new blood supply lines.",
      },
      {
        id: "c",
        label: "It carries oxygen directly through the bloodstream inside red blood cells.",
        isCorrect: false,
        feedback:
          "Oxygen is carried by hemoglobin inside red blood cells; VEGF-A is a secreted signalling protein that instructs vessel-lining cells to sprout.",
      },
    ],
  },
  {
    id: "q-target",
    prompt: "2. What molecule does Bevacizumab directly bind?",
    citationId: "REF-MULLER-1998",
    options: [
      {
        id: "a",
        label: "Endothelial VEGFR-2 receptors embedded in the blood vessel wall.",
        isCorrect: false,
        feedback:
          "Important distinction: Bevacizumab never binds VEGFR-2 receptors on the vessel wall. It captures the VEGF-A ligand itself in open fluid.",
      },
      {
        id: "b",
        label: "DNA inside rapidly dividing tumour cells.",
        isCorrect: false,
        feedback:
          "Classic chemotherapy drugs target DNA or cell division inside cancer cells. Bevacizumab acts outside cells on a soluble messenger.",
      },
      {
        id: "c",
        label: "Free extracellular VEGF-A homodimers, sterically capping both docking poles.",
        isCorrect: true,
        feedback:
          "Correct. As shown in the 2.4 Å PDB 1BJ1 crystal structure, two Fab arms cap the opposite docking ends of free VEGF-A so it cannot engage VEGFR-1 or VEGFR-2.",
      },
    ],
  },
  {
    id: "q-killing",
    prompt: "3. Does Bevacizumab directly destroy tumour cells or guarantee tumour starvation?",
    citationId: "REF-FDA-PI",
    options: [
      {
        id: "a",
        label: "Yes—blocking VEGF-A directly kills cancer cells and always starves the tumour.",
        isCorrect: false,
        feedback:
          "Evidence guardrail: Bevacizumab does not directly kill cancer cells, and tumours can adapt via backup signals. That is why it is usually combined with chemotherapy or immunotherapy.",
      },
      {
        id: "b",
        label:
          "No—it interferes with VEGF-A vessel signalling (and can transiently steady leaky vessels), rather than directly killing cancer cells or guaranteeing starvation.",
        isCorrect: true,
        feedback:
          "Exactly right. Reducing VEGF-A signalling slows chaotic new vessel sprouting and is primarily used in partner regimens across approved indications, balanced against wound-healing and bleeding risks.",
      },
    ],
  },
];

interface KnowledgeCheckProps {
  citationById: Record<string, CitationRecord>;
  onSelectCitation: (citation: CitationRecord) => void;
}

export function KnowledgeCheck({
  citationById,
  onSelectCitation,
}: KnowledgeCheckProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const answeredCount = Object.keys(answers).length;
  const resetQuiz = () => setAnswers({});

  return (
    <section
      aria-labelledby="knowledge-check-heading"
      className="mx-auto max-w-[1360px] px-4 pt-12 sm:px-6 lg:px-12 lg:pt-16"
    >
      <div className="rounded-xl border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bg-hairline-dark)] pb-4">
          <div>
            <p className="font-mono-specimen text-xs uppercase tracking-[0.14em] text-[var(--bio-mab-cdr)]">
              Interactive Comprehension Check · Non-Graded
            </p>
            <h2
              id="knowledge-check-heading"
              className="font-display mt-1 text-[clamp(1.6rem,2.8vw,2.3rem)] leading-tight text-[var(--text-ivory)]"
            >
              Check Your Understanding
            </h2>
            <p className="mt-1 text-sm text-[var(--text-mist)]">
              Three quick questions to test the core mechanism and common misconceptions. Select any option for immediate explanation.
            </p>
          </div>

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={resetQuiz}
              className="font-mono-specimen min-h-[36px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-3 py-1.5 text-xs uppercase tracking-[0.08em] text-[var(--text-mist)] transition hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
            >
              Try questions again
            </button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {QUESTIONS.map((q) => {
            const selectedOptionId = answers[q.id];
            const selectedOption = q.options.find((o) => o.id === selectedOptionId);
            const cite = citationById[q.citationId];

            return (
              <fieldset
                key={q.id}
                className="flex flex-col justify-between rounded-lg border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)]/80 p-4"
              >
                <div>
                  <legend className="text-sm font-semibold leading-snug text-[var(--text-ivory)]">
                    {q.prompt}
                  </legend>

                  <div className="mt-3 space-y-2">
                    {q.options.map((opt) => {
                      const isSelected = selectedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                          }
                          className={`w-full rounded border p-2.5 text-left text-xs leading-relaxed transition ${
                            isSelected
                              ? opt.isCorrect
                                ? "border-[var(--bio-endothelial)] bg-[rgba(46,196,182,0.14)] text-[var(--text-ivory)]"
                                : "border-[var(--bio-vegfa)] bg-[rgba(229,159,60,0.12)] text-[var(--text-ivory)]"
                              : "border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)]/50 text-[var(--text-mist)] hover:border-[var(--bg-hairline-dark-strong)] hover:text-[var(--text-ivory)]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedOption && (
                  <div
                    aria-live="polite"
                    className={`mt-3 rounded border p-3 text-xs leading-relaxed ${
                      selectedOption.isCorrect
                        ? "border-[var(--bio-endothelial)]/45 bg-[rgba(46,196,182,0.08)] text-[var(--text-ivory)]"
                        : "border-[var(--bio-vegfa)]/45 bg-[rgba(229,159,60,0.08)] text-[var(--text-ivory)]"
                    }`}
                  >
                    <p className="font-mono-specimen mb-1 text-[10px] uppercase tracking-[0.08em] text-[var(--bio-mab-cdr)]">
                      {selectedOption.isCorrect ? "Verified Concept" : "Clarification"}
                    </p>
                    <p className="text-[var(--text-mist)]">{selectedOption.feedback}</p>
                    {cite && (
                      <button
                        type="button"
                        onClick={() => onSelectCitation(cite)}
                        className="font-mono-specimen mt-2 inline-flex min-h-[26px] items-center rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-2 text-[10px] text-[var(--bio-mab-cdr)] hover:border-[var(--bio-mab-cdr)]"
                      >
                        Source: {q.citationId}
                      </button>
                    )}
                  </div>
                )}
              </fieldset>
            );
          })}
        </div>
      </div>
    </section>
  );
}
