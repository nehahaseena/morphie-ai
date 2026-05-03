import { motion } from 'motion/react';
import { useSessionStore } from '../store/useSessionStore';
import { Pill, Activity, ShieldAlert, BadgeCheck, ArrowRight, Settings2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { DrugCandidate } from '../types';

const MOCK_DRUGS: DrugCandidate[] = [
  {
    id: 'D1',
    name: 'Sotorasib',
    chembl_id: 'CHEMBL4471374',
    matchScore: 0.88,
    bindingAffinity: -11.2,
    selectivityIndex: 0.92,
    clinicalEvidence: 1.0,
    structuralFit: 0.85,
    indication: 'Non-small cell lung cancer (NSCLC)',
    status: 'confirmed',
    description: 'Highly selective, first-in-class small molecule that irreversibly inhibits KRAS G12D.'
  },
  {
    id: 'D2',
    name: 'Adagrasib',
    chembl_id: 'CHEMBL4532932',
    matchScore: 0.82,
    bindingAffinity: -10.8,
    selectivityIndex: 0.85,
    clinicalEvidence: 0.95,
    structuralFit: 0.80,
    indication: 'Colorectal cancer with KRAS mutation',
    status: 'confirmed',
    description: 'Binds to the Switch II pocket of the inactive mutant protein.'
  },
  {
    id: 'D3',
    name: 'JDQ443',
    chembl_id: 'CHEMBL4801122',
    matchScore: 0.74,
    bindingAffinity: -9.5,
    selectivityIndex: 0.78,
    clinicalEvidence: 0.4,
    structuralFit: 0.88,
    indication: 'Solid tumors (Phase Ib/II)',
    status: 'confirmed',
    description: 'Structurally distinct inhibitor with potential for reduced resistance.'
  }
];

export function DrugSelectionPage() {
  const mutation = useSessionStore((state) => state.mutation);
  const matchThreshold = useSessionStore((state) => state.matchThreshold);
  const setMatchThreshold = useSessionStore((state) => state.setMatchThreshold);
  const setSelectedDrug = useSessionStore((state) => state.setSelectedDrug);
  const setCurrentPage = useSessionStore((state) => state.setCurrentPage);

  if (!mutation) {
    setCurrentPage('search');
    return null;
  }

  const handleSelect = (drug: DrugCandidate) => {
    setSelectedDrug(drug);
    if (drug.matchScore >= matchThreshold) {
      setCurrentPage('simulate');
    } else {
      setCurrentPage('ai-suggest');
    }
  };

  return (
    <div className="min-h-screen pt-24 px-4 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-8">
        <div>
          <h2 className="text-4xl font-bold text-[var(--text-primary)] mb-4">Therapeutic Candidates</h2>
          <p className="text-[var(--text-muted)] max-w-2xl">
            Listing drugs targeting <span className="text-[var(--text-primary)] font-bold">{mutation.gene.symbol}</span> identified via ChEMBL cross-reference. Each candidate is scored based on binding affinity, selectivity, and clinical maturity.
          </p>
        </div>

        <div className="bg-[var(--card-bg)] border border-[var(--border)] p-6 rounded-3xl shadow-sm w-full md:w-auto">
          <div className="flex items-center justify-between mb-4 gap-12">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)]">
              <Settings2 size={16} />
              MATCH THRESHOLD
            </div>
            <div className="text-xl font-mono font-bold text-[var(--accent)]">{(matchThreshold * 100).toFixed(0)}%</div>
          </div>
          <input 
            type="range" 
            min="0.5" 
            max="0.95" 
            step="0.05" 
            value={matchThreshold}
            onChange={(e) => setMatchThreshold(parseFloat(e.target.value))}
            className="w-full accent-[var(--accent)] h-1 rounded-full cursor-pointer"
          />
          <div className="flex justify-between mt-2 text-[10px] text-[var(--text-muted)] font-mono">
            <span>LOOSE (50%)</span>
            <span>STRICT (95%)</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 mb-12">
        {MOCK_DRUGS.map((drug, i) => {
          const isMatched = drug.matchScore >= matchThreshold;
          return (
            <motion.div
              key={drug.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                "group relative p-8 rounded-[2rem] border transition-all shadow-sm overflow-hidden flex flex-col md:flex-row gap-8 items-center",
                isMatched 
                  ? "bg-emerald-500/[0.03] border-emerald-500/20 hover:border-emerald-500/40" 
                  : "bg-amber-500/[0.03] border-amber-500/20 hover:border-amber-500/40"
              )}
            >
              <div className="flex-1 flex flex-col md:flex-row gap-8 items-start">
                <div className="w-16 h-16 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] flex items-center justify-center text-[var(--text-muted)] group-hover:scale-110 transition-transform">
                  <Pill size={32} />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-2xl font-bold text-[var(--text-primary)]">{drug.name}</h3>
                    <div className="px-2 py-1 rounded bg-[var(--bg-secondary)] border border-[var(--border)] text-[10px] text-[var(--text-muted)] font-mono">
                      {drug.chembl_id}
                    </div>
                  </div>
                  <p className="text-sm text-[var(--text-muted)] mb-4 leading-relaxed max-w-xl">
                    {drug.description}
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      {drug.indication}
                    </div>
                    {isMatched ? (
                      <div className="flex items-center gap-2 text-xs text-emerald-600 font-bold">
                        <BadgeCheck size={16} />
                        MATCH CONFIRMED
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-amber-600 font-bold">
                        <ShieldAlert size={16} />
                        BELOW THRESHOLD
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 w-full md:w-auto min-w-[300px]">
                <div className="text-center md:text-left">
                  <div className="text-[10px] text-[var(--text-muted)] font-mono mb-1">ΔG ENERGETICS</div>
                  <div className="text-lg font-bold text-[var(--text-primary)] font-mono">{drug.bindingAffinity}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">kcal/mol</div>
                </div>
                <div className="text-center md:text-left">
                  <div className="text-[10px] text-[var(--text-muted)] font-mono mb-1">SELECTIVITY</div>
                  <div className="text-lg font-bold text-[var(--text-primary)] font-mono">{((drug.selectivityIndex ?? 0) * 100).toFixed(0)}%</div>
                  <div className="text-[10px] text-[var(--text-muted)]">Specificity</div>
                </div>
                <div className="text-center md:text-left">
                  <div className="text-[10px] text-[var(--text-muted)] font-mono mb-1">EVIDENCE</div>
                  <div className="text-lg font-bold text-[var(--text-primary)] font-mono">{(drug.clinicalEvidence ?? 0).toFixed(1)}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">Maturity</div>
                </div>
                <div className="flex flex-col items-center justify-center">
                  <div className="text-[10px] text-[var(--text-muted)] font-mono mb-1">MATCH SCORE</div>
                  <div className={cn(
                    "text-2xl font-bold font-mono",
                    isMatched ? "text-emerald-600" : "text-amber-600"
                  )}>
                    {((drug.matchScore ?? 0) * 100).toFixed(0)}%
                  </div>
                </div>
              </div>

              <button 
                onClick={() => handleSelect(drug)}
                className={cn(
                "px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 w-full md:w-auto whitespace-nowrap",
                isMatched 
                  ? "bg-emerald-600 text-white shadow-xl shadow-emerald-600/20" 
                  : "bg-amber-100 border border-amber-200 text-amber-700 hover:bg-amber-200"
              )}>
                {isMatched ? 'Select for Simulation' : 'View AI Recommendations'}
                <ArrowRight size={18} />
              </button>
            </motion.div>
          );
        })}
      </div>

      <div className="p-8 border border-white/5 bg-black/20 rounded-3xl text-center">
        <p className="text-sm text-[var(--text-muted)] italic">
          "Don't see the drug you're looking for? Use the <span className="text-[var(--accent2)] underline">AI Proposal tool</span> to discover novel candidates or off-label repurposed drugs for this specific variant."
        </p>
      </div>
    </div>
  );
}
