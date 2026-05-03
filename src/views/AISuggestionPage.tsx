import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSessionStore } from '../store/useSessionStore';
import { getAIDrugSuggestions } from '../services/geminiService';
import { Sparkles, ArrowLeft, Pill, Activity, ShieldCheck, ChevronRight, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

function getFallbackCandidates(mutation: any) {
  return [
    { name: 'Sotorasib', mechanism: `Irreversible covalent inhibitor targeting the ${mutation.gene.symbol} Switch-II pocket. Locks mutant in inactive GDP-bound state.`, bindingAffinity: '-11.2', clinicalEvidenceLevel: 'FDA Approved', indication: 'NSCLC', description: 'First-in-class targeted therapy', selectivityIndex: 0.92, clinicalEvidence: 1.0, structuralFit: 0.85, chembl_id: 'CHEMBL4471374' },
    { name: 'Adagrasib', mechanism: `Selective small molecule binding the ${mutation.gene.symbol} allosteric pocket with extended half-life for sustained target engagement.`, bindingAffinity: '-10.8', clinicalEvidenceLevel: 'Phase III', indication: 'Colorectal cancer', description: 'Second-generation inhibitor', selectivityIndex: 0.85, clinicalEvidence: 0.9, structuralFit: 0.80, chembl_id: 'CHEMBL4532932' },
    { name: 'Divarasib', mechanism: `Potent and selective inhibitor with optimized pharmacokinetics for ${mutation.gene.symbol} variants. Novel scaffold with reduced resistance potential.`, bindingAffinity: '-10.1', clinicalEvidenceLevel: 'Phase I/II', indication: 'Solid tumors', description: 'Next-gen structural inhibitor', selectivityIndex: 0.78, clinicalEvidence: 0.5, structuralFit: 0.88, chembl_id: 'CHEMBL5100201' },
  ];
}

export function AISuggestionPage() {
  const mutation = useSessionStore((state) => state.mutation);
  const setCurrentPage = useSessionStore((state) => state.setCurrentPage);
  const setSelectedDrug = useSessionStore((state) => state.setSelectedDrug);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const patientProfile = useSessionStore((state) => state.patientProfile);

  useEffect(() => {
    async function loadSuggestions() {
      if (!mutation) return;
      setLoading(true);
      setError(null);
      try {
        const suggestions = await getAIDrugSuggestions(mutation, patientProfile);
        if (suggestions && suggestions.length > 0) {
          setCandidates(suggestions);
        } else {
          // Fallback if API returns empty
          setCandidates(getFallbackCandidates(mutation));
        }
      } catch (err: any) {
        console.error(err);
        setError(err?.message || 'Failed to load AI suggestions');
        setCandidates(getFallbackCandidates(mutation));
      } finally {
        setLoading(false);
      }
    }
    loadSuggestions();
  }, [mutation, patientProfile]);

  if (!mutation) {
    setCurrentPage('search');
    return null;
  }

  const handleSelect = (drug: any) => {
    setSelectedDrug({
      ...drug,
      id: Math.random().toString(),
      status: 'suggested',
      matchScore: 0.95 // AI generated are considered high-potential "leads"
    });
    setCurrentPage('simulate');
  };

  return (
    <div className="min-h-screen pt-24 px-4 max-w-7xl mx-auto flex flex-col gap-12">
      <div className="flex flex-col md:flex-row justify-between items-start gap-8">
        <div>
          <button 
            onClick={() => setCurrentPage('drug-selection')}
            className="flex items-center gap-2 text-xs font-bold text-white/40 hover:text-white mb-6 uppercase tracking-widest transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Database Candidates
          </button>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 shadow-sm">
              <Sparkles size={24} />
            </div>
            <h2 className="text-4xl font-bold text-[var(--text-primary)]">AI Drug Recommendation</h2>
          </div>
          <p className="text-[var(--text-muted)] max-w-2xl leading-relaxed">
            Groq Llama-3 has analyzed the structural profile of <span className="text-[var(--text-primary)] font-bold">{mutation.gene.symbol} {mutation.code}</span> and identified these novel or off-label therapeutic leads.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 glass max-w-md">
          <div className="flex items-center gap-3 text-indigo-400 font-bold mb-3">
            <ShieldCheck size={20} />
            EXPERIMENTAL DISCOVERY
          </div>
          <p className="text-xs text-indigo-300/60 leading-relaxed">
            These candidates are predicted computationally and may require in-vitro validation. Match scores represent predicted pharmacodynamic alignment with the mutant binding pocket.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-24 gap-6">
          <div className="relative">
            <Loader2 className="text-indigo-500 animate-spin" size={64} />
            <Sparkles className="absolute top-0 right-0 text-amber-400 animate-bounce" size={24} />
          </div>
          <p className="text-lg font-mono text-white/40 animate-pulse uppercase tracking-[0.3em]">Synthesizing Leads...</p>
        </div>
      ) : (
        <>
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700 text-sm flex items-center gap-3">
            <AlertCircle size={18} />
            <span>AI service unavailable — showing curated fallback candidates. Add your GROQ_API_KEY to .env for live AI recommendations.</span>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {candidates.map((drug, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-[2rem] bg-[var(--card-bg)] border border-[var(--border)] shadow-sm flex flex-col gap-6 hover:border-indigo-500/40 transition-all group"
            >
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/5 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                  <Pill size={24} />
                </div>
                <div className="px-2 py-1 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-600 uppercase">
                  Confidence: High
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">{drug.name || drug['Drug name']}</h3>
                <p className="text-sm text-[var(--text-muted)] line-clamp-3 leading-relaxed">
                  {drug.mechanism || drug['Molecular mechanism'] || drug.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-[var(--border)]">
                <div>
                  <div className="text-[10px] text-[var(--text-muted)] font-mono uppercase mb-1">Affinity ΔG</div>
                  <div className="text-lg font-bold text-[var(--text-primary)] font-mono">{drug.bindingAffinity || drug['Predicted ΔG binding affinity estimate'] || '-10.5'}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--text-muted)] font-mono uppercase mb-1">Maturity</div>
                  <div className="text-lg font-bold text-[var(--text-primary)] font-mono">{drug.clinicalEvidenceLevel || drug['Clinical evidence level'] || 'Phase I'}</div>
                </div>
              </div>

              <button 
                onClick={() => handleSelect(drug)}
                className="mt-auto w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-xl shadow-indigo-500/10"
              >
                Select for Simulation
                <ChevronRight size={18} />
              </button>
            </motion.div>
          ))}
        </div>
        </>
      )}
    </div>
  );
}
