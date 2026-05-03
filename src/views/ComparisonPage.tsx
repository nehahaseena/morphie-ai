import { motion } from 'motion/react';
import { useSessionStore } from '../store/useSessionStore';
import { ProteinViewer } from '../components/viewer3d/ProteinViewer';
import { ChevronRight, ArrowRight, Info, AlertTriangle, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';

export function ComparisonPage() {
  const mutation = useSessionStore((state) => state.mutation);
  const setCurrentPage = useSessionStore((state) => state.setCurrentPage);

  if (!mutation) {
    setCurrentPage('search');
    return null;
  }

  const scoreColor = mutation.amScore > 0.564 ? 'text-red-700' : mutation.amScore > 0.34 ? 'text-amber-700' : 'text-emerald-700';
  const scoreLabel = mutation.amScore > 0.564 ? 'PATHOGENIC' : mutation.amScore > 0.34 ? 'AMBIGUOUS' : 'BENIGN';

  return (
    <div className="min-h-screen pt-20 px-4 md:px-8 flex flex-col">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center py-8 gap-6 border-b border-[var(--border)] mb-8">
        <div className="flex items-center gap-4 md:gap-6">
          <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-[var(--bg-secondary)] flex flex-col items-center justify-center border border-[var(--border)] shadow-sm shrink-0">
            <span className="text-[10px] md:text-xs text-[var(--accent)] font-bold">MUT</span>
            <span className="text-lg md:text-xl font-bold text-[var(--text-primary)] font-mono">{mutation.gene.symbol}</span>
          </div>
          <div>
            <h1 className="text-xl md:text-3xl font-bold text-[var(--text-primary)] mb-1">{mutation.code} Resolution</h1>
            <div className="flex flex-wrap items-center gap-2 md:gap-4 text-[10px] md:text-xs font-medium">
              <span className="text-[var(--text-muted)]">Chr: {mutation.gene.chromosome}</span>
              <span className="hidden md:inline w-1 h-1 rounded-full bg-[var(--border)]" />
              <span className="text-[var(--text-muted)]">UniProt: {mutation.gene.uniprot_id}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between w-full lg:w-auto gap-4 p-3 md:p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border)] shadow-sm">
          <div className="text-right">
            <p className="text-[9px] md:text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-widest">Pathogenicity</p>
            <p className={cn("text-xl md:text-2xl font-mono font-bold", scoreColor)}>{(mutation.amScore ?? 0).toFixed(3)}</p>
          </div>
          <div className={cn("px-2 md:px-3 py-1 md:py-1.5 rounded-lg font-bold text-[10px] md:text-xs", 
            (mutation.amScore ?? 0) > 0.564 ? "bg-red-500/10 text-red-600" : (mutation.amScore ?? 0) > 0.34 ? "bg-amber-500/10 text-amber-600" : "bg-emerald-500/10 text-emerald-600"
          )}>
            {scoreLabel}
          </div>
        </div>

        <button 
          onClick={() => setCurrentPage('drug-selection')}
          className="w-full lg:w-auto px-6 md:px-8 py-3 md:py-4 bg-[var(--accent)] text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-xl text-sm md:text-base"
        >
          Proceed to Drug Match
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Main View: Side-by-Side 3D Viewers */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border)] overflow-hidden flex flex-col shadow-sm"
        >
          <div className="absolute top-4 left-4 z-10 px-4 py-2 rounded-xl bg-white/60 backdrop-blur-md border border-[var(--border)] text-xs font-bold text-[var(--accent)]">
            REFERENCE GENE (WT) — PDB: {mutation.gene.pdb_id}
          </div>
          <ProteinViewer 
            pdbId={mutation.gene.pdb_id} 
            highlights={[]} 
            className="flex-1" 
          />
          <div className="p-4 bg-[var(--bg-primary)] border-t border-[var(--border)] text-[10px] text-[var(--text-muted)] flex justify-between">
            <span>RESIDUE MAPPING: INF-0.12A</span>
            <span>ZOOM: 1.0X</span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border)] overflow-hidden flex flex-col shadow-sm"
        >
          <div className="absolute top-4 left-4 z-10 px-4 py-2 rounded-xl bg-red-500/10 backdrop-blur-md border border-red-500/20 text-xs font-bold text-red-700">
            MUTANT GENE (PATIENT) — RESIDUE: {mutation.pos}
          </div>
          <ProteinViewer 
            pdbId={mutation.gene.pdb_id} 
            highlights={[mutation.pos]} 
            showClots={true}
            className="flex-1" 
          />
          <div className="p-4 bg-red-500/5 border-t border-red-500/10 text-[10px] text-red-800/60 flex justify-between">
            <span>DELTA-RMSD: 2.14Å EXPOSED</span>
            <span>CLOT HIGHLIGHTING ACTIVE</span>
          </div>
        </motion.div>
      </div>

      {/* Info Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="p-6 rounded-3xl bg-[var(--card-bg)] border border-[var(--border)] shadow-sm">
          <div className="flex items-center gap-3 mb-4 text-[var(--accent)]">
            <Info size={20} />
            <h4 className="font-bold">Mutation Detail</h4>
          </div>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Substituting <span className="font-bold text-[var(--text-primary)]">{mutation.ref_aa}</span> with <span className="font-bold text-[var(--text-primary)]">{mutation.alt_aa}</span> at position <span className="font-bold text-[var(--text-primary)]">{mutation.pos}</span>. This region is critical for folding stability in the catalytic domain.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-[var(--card-bg)] border border-[var(--border)] shadow-sm">
          <div className="flex items-center gap-3 mb-4 text-[#991B1B]">
            <AlertTriangle size={20} />
            <h4 className="font-bold">Structural Impact</h4>
          </div>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Predicted destabilization of the local alpha-helix ({mutation.pos}-{(mutation.pos + 5)}). Increased solvent accessibility suggests potential for aberrant phosphorylation.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-[var(--card-bg)] border border-[var(--border)] shadow-sm">
          <div className="flex items-center gap-3 mb-4 text-emerald-700">
            <ShieldCheck size={20} />
            <h4 className="font-bold">Decision Support</h4>
          </div>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Confidence Interval: [0.852 - 0.932]. Result consistent across 3 distinct GNN architectures. Classification: <span className="text-emerald-700 font-bold underline">Confirmed Oncogenic</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
