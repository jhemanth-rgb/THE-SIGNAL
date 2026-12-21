import rawPdb1bj1 from "@/data/pdb-1bj1.json";

export type MolecularActorId = "all" | "vegfa" | "fab_1" | "fab_2" | "interface";
export type MolecularRepresentation = "ribbon" | "surface" | "both";

export interface PdbResidueTuple {
  resseq: number;
  resname: string;
  ssCode: 0 | 1 | 2; // 0: coil, 1: helix, 2: sheet
  x: number;
  y: number;
  z: number;
  isInterface: boolean;
}

export interface PdbChainData {
  chainId: "V" | "W" | "L" | "H" | "J" | "K";
  actorId: "vegfa" | "fab_1" | "fab_2";
  label: string;
  role: string;
  residueCount: number;
  residueSpan: string;
  residues: PdbResidueTuple[];
}

export interface Pdb1BJ1Dataset {
  pdbId: string;
  title: string;
  method: string;
  resolutionAngstrom: number;
  authors: string;
  pmid: string;
  doi: string;
  biologicalAssembly: string;
  missingContextNote: string;
  interfaceSummary: {
    distanceCutoffAngstrom: number;
    vegfaContactCount: number;
    fabContactCount: number;
    pole1Center: [number, number, number];
    pole2Center: [number, number, number];
    vegfaSampleResidues: string[];
    fabSampleResidues: string[];
  };
  chains: PdbChainData[];
}

export const PDB_ACTOR_DESCRIPTIONS: Record<
  MolecularActorId,
  {
    name: string;
    chains: string;
    epistemicTag: string;
    summary: string;
  }
> = {
  all: {
    name: "Full Crystallized Complex (PDB 1BJ1)",
    chains: "Chains V, W, L, H, J, K (1,050 CA residues)",
    epistemicTag: "Experimentally determined X-ray structure (2.40 Å)",
    summary:
      "Symmetric hexameric biological assembly: one E. coli-expressed VEGF-A receptor-binding homodimer (V, W; residues 14–107) capped at opposite poles by two humanized Fab-12 antigen-binding fragments (L/H and J/K). Therapeutic Bevacizumab is CHO-expressed full-length IgG1.",
  },
  vegfa: {
    name: "VEGF-A Receptor-Binding Homodimer",
    chains: "Chains V & W (residues 14–107 each)",
    epistemicTag: "Experimentally determined in PDB 1BJ1",
    summary:
      "Antiparallel homodimer presenting two identical receptor-binding poles. Only the core receptor-binding domain is present in 1BJ1; heparin-binding tails (e.g. VEGF165) are absent from the crystal.",
  },
  fab_1: {
    name: "Neutralizing Antibody Fab-12 #1",
    chains: "Chains L (Light) & H (Heavy)",
    epistemicTag: "Experimentally determined Fab fragment",
    summary:
      "One of Bevacizumab's two antigen-binding Fab arms bound to Pole 1 of VEGF-A. The full-length IgG1 hinge and Fc stem are NOT crystallized in PDB 1BJ1.",
  },
  fab_2: {
    name: "Neutralizing Antibody Fab-12 #2",
    chains: "Chains J (Light) & K (Heavy)",
    epistemicTag: "Experimentally determined Fab fragment",
    summary:
      "Second Fab-12 fragment bound symmetrically to Pole 2 of the VEGF-A homodimer, demonstrating 2:1 Fab-to-dimer steric neutralization.",
  },
  interface: {
    name: "Contact Interface (< 4.5 Å)",
    chains: "38 VEGF-A residues · 46 Fab residues",
    epistemicTag: "Calculated from PDB 1BJ1 heavy-atom coordinates",
    summary:
      "Highlights the 38 VEGF-A and 46 Fab residues containing heavy atoms within 4.5 Å across the complex interface—including VEGF-A's 80s loop (Gln79–Ile91) and Fab CDR loops—overlapping the VEGFR-1/VEGFR-2 binding footprint.",
  },
};

export function loadPdb1BJ1(): Pdb1BJ1Dataset {
  const raw = rawPdb1bj1;
  return {
    pdbId: raw.pdb_id,
    title: raw.title,
    method: raw.method,
    resolutionAngstrom: raw.resolution_angstrom,
    authors: raw.authors,
    pmid: raw.pmid,
    doi: raw.doi,
    biologicalAssembly: raw.biological_assembly,
    missingContextNote: raw.missing_context_note,
    interfaceSummary: {
      distanceCutoffAngstrom: raw.interface_summary.distance_cutoff_angstrom,
      vegfaContactCount: raw.interface_summary.vegfa_contact_count,
      fabContactCount: raw.interface_summary.fab_contact_count,
      pole1Center: raw.interface_summary.pole1_center as [number, number, number],
      pole2Center: raw.interface_summary.pole2_center as [number, number, number],
      vegfaSampleResidues: raw.interface_summary.vegfa_sample_residues,
      fabSampleResidues: raw.interface_summary.fab_sample_residues,
    },
    chains: raw.chains.map((c) => ({
      chainId: c.chain_id as PdbChainData["chainId"],
      actorId: c.actor_id as PdbChainData["actorId"],
      label: c.label,
      role: c.role,
      residueCount: c.residue_count,
      residueSpan: c.residue_span,
      residues: c.residues.map((tuple) => ({
        resseq: Number(tuple[0]),
        resname: String(tuple[1]),
        ssCode: Number(tuple[2]) as 0 | 1 | 2,
        x: Number(tuple[3]),
        y: Number(tuple[4]),
        z: Number(tuple[5]),
        isInterface: Number(tuple[6]) === 1,
      })),
    })),
  };
}
