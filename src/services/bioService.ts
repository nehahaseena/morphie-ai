import { fastResolveMutation } from './groqService';

export async function resolveMutation(code: string) {
  try {
    const groqResult = await fastResolveMutation(code);
    if (groqResult) return sanitizeMutation(groqResult, code);
  } catch (error) {
    console.error('Mutation resolution failed:', error);
  }
  return createEmptyMutation(code);
}

function sanitizeMutation(raw: any, code: string): any {
  return {
    code: raw.code || code,
    gene: {
      id: raw.gene?.id || 'ENSG00000000000',
      symbol: raw.gene?.symbol || 'UNKNOWN',
      name: raw.gene?.name || 'Uncharacterized Protein',
      description: raw.gene?.description || 'No description available.',
      uniprot_id: raw.gene?.uniprot_id || 'P00000',
      pdb_id: raw.gene?.pdb_id || '1A01',
      chromosome: raw.gene?.chromosome || 'N/A'
    },
    amScore: typeof raw.amScore === 'number' ? raw.amScore : 0.5,
    pos: typeof raw.pos === 'number' ? raw.pos : 1,
    ref_aa: raw.ref_aa || 'X',
    alt_aa: raw.alt_aa || 'X',
    status: raw.status || 'vus'
  };
}

function createEmptyMutation(code: string): any {
  return sanitizeMutation({}, code);
}

export async function batchResolveMutations(codes: string[]) {
  // Simple map for demo purposes, could be optimized
  return Promise.all(codes.slice(0, 10).map(code => resolveMutation(code)));
}
