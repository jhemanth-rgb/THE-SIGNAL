import { describe, expect, it } from "vitest";
import { loadPdb1BJ1, PDB_ACTOR_DESCRIPTIONS } from "@/lib/pdb1bj1";

describe("Verified PDB 1BJ1 Experimental Dataset", () => {
  it("loads all 6 experimentally determined chains (V, W, L, H, J, K) with 1,050 residues", () => {
    const pdb = loadPdb1BJ1();
    expect(pdb.pdbId).toBe("1BJ1");
    expect(pdb.resolutionAngstrom).toBe(2.4);
    expect(pdb.pmid).toBe("9753694");
    expect(pdb.chains).toHaveLength(6);

    const totalResidues = pdb.chains.reduce((sum, c) => sum + c.residueCount, 0);
    expect(totalResidues).toBe(1050);

    const chainIds = pdb.chains.map((c) => c.chainId);
    expect(chainIds).toEqual(["V", "W", "L", "H", "J", "K"]);
  });

  it("records real <4.5 A binding interface counts and missing context disclaimer", () => {
    const pdb = loadPdb1BJ1();
    expect(pdb.interfaceSummary.distanceCutoffAngstrom).toBe(4.5);
    expect(pdb.interfaceSummary.vegfaContactCount).toBe(38);
    expect(pdb.interfaceSummary.fabContactCount).toBe(46);
    expect(pdb.missingContextNote).toMatch(/NOT present in 1BJ1/i);
    expect(PDB_ACTOR_DESCRIPTIONS.fab_1.summary).toMatch(/NOT crystallized in PDB 1BJ1/i);
  });
});
