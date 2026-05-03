export interface GeneInfo {
  id: string;
  symbol: string;
  name: string;
  description: string;
  uniprot_id: string;
  pdb_id: string;
  chromosome: string;
}

export interface MutationResult {
  code: string;
  gene: GeneInfo;
  amScore: number; // AlphaMissense score (0-1)
  pos: number;
  ref_aa: string;
  alt_aa: string;
  status: 'benign' | 'ambiguous' | 'pathogenic';
}

export interface DrugCandidate {
  id: string;
  name: string;
  chembl_id: string;
  smiles?: string;
  matchScore: number;
  bindingAffinity: number; // ΔG
  selectivityIndex: number;
  clinicalEvidence: number;
  structuralFit: number;
  indication: string;
  status: 'confirmed' | 'suggested';
  description: string;
}

export interface SimulationStep {
  step: number;
  total: number;
  deltaG: number;
  rmsd: number;
  hBonds: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export type Theme = 'light' | 'dark' | 'balanced';

export type Comorbidity = 'Diabetes' | 'Hypertension' | 'Liver Disease' | 'Kidney Disease' | 'Heart Disease' | 'None';

export interface PatientProfile {
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  isPregnant: boolean;
  comorbidities: Comorbidity[];
}

