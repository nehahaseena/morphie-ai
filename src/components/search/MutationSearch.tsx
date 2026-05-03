import { useState, KeyboardEvent } from 'react';
import { Search, ChevronRight, Zap, Loader2 } from 'lucide-react';
import { useSessionStore } from '../../store/useSessionStore';
import { cn } from '../../lib/utils';
import { resolveMutation } from '../../services/bioService';

// Mock data for initial suggestions
const MOCK_SUGGESTIONS = [
  {
    code: 'FLT3-ITD',
    symbol: 'FLT3',
    indication: 'Acute Myeloid Leukemia (AML)'
  },
  {
    code: 'BRCA1 C.5266DUP',
    symbol: 'BRCA1',
    indication: 'Ovarian Cancer'
  },
  {
    code: 'IDH1 R132H',
    symbol: 'IDH1',
    indication: 'Leukemia (AML)'
  },
  {
    code: 'TP53 R248W',
    symbol: 'TP53',
    indication: 'Ovarian/Complex Cancers'
  }
];

export function MutationSearch() {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const setMutation = useSessionStore((state) => state.setMutation);
  const setCurrentPage = useSessionStore((state) => state.setCurrentPage);

  const handleSelect = async (code: string) => {
    setIsLoading(true);
    try {
      const m = await resolveMutation(code);
      setMutation(m);
      setCurrentPage('compare');
    } catch (error) {
      console.error('Resolution failed:', error);
      alert('Failed to resolve mutation. Please check the code format.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && query.trim()) {
      handleSelect(query);
    }
  };

  const filteredSuggestions = query.length >= 1 
    ? MOCK_SUGGESTIONS.filter(s => s.code.toLowerCase().includes(query.toLowerCase()) || s.symbol.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <div className="h-full min-h-[300px] flex flex-col bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)]">
          <Zap size={20} />
        </div>
        <h3 className="text-xl font-bold text-[var(--text-primary)]">Direct Mutation Search</h3>
      </div>

      <div className="relative mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder={isLoading ? "Resolving genomic variant..." : "e.g. KRAS G12D or p.Gly12Asp"}
          className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-2xl py-4 pl-12 pr-12 text-[var(--text-primary)] focus:border-[var(--accent)] outline-none transition-all placeholder:text-[var(--text-muted)] disabled:opacity-50"
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={20} />
        
        {isLoading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--accent)] animate-spin">
            <Loader2 size={20} />
          </div>
        )}

        {isFocused && filteredSuggestions.length > 0 && !isLoading && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-xl z-50 overflow-hidden translate-y-0">
            {filteredSuggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSelect(s.code)}
                className="w-full flex items-center justify-between p-4 hover:bg-[var(--accent)]/5 text-left transition-colors border-b border-[var(--border)] last:border-0"
              >
                <div className="flex flex-col">
                  <div className="font-bold text-[var(--text-primary)]">{s.code}</div>
                  <div className="text-[10px] text-[var(--accent)] font-bold uppercase">{s.indication}</div>
                </div>
                <ChevronRight size={16} className="text-[var(--text-muted)]" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-bold mb-4">Supported Formats</p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'HGVS Protein', example: 'p.Gly12Asp' },
            { label: 'HGVS cDNA', example: 'c.35G>A' },
            { label: 'COSMIC', example: 'COSM4145' },
            { label: 'Gene + AA', example: 'BRAF V600E' }
          ].map((item, i) => (
            <div key={i} className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--text-muted)] mb-1">{item.label}</div>
              <div className="text-xs font-mono text-[var(--text-primary)]/70">{item.example}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto pt-8 border-t border-[var(--border)]">
        <p className="text-xs text-[var(--text-muted)] leading-relaxed italic">
          "Search for common oncogenic drivers or upload clinical sequencing data in raw text format for instant decomposition."
        </p>
      </div>
    </div>
  );
}
