import React, { useState } from 'react';
import { Sparkles, Send, Loader2, Search, ArrowRight } from 'lucide-react';
import { genomicChat } from '../../services/groqService';
import { useSessionStore } from '../../store/useSessionStore';
import { resolveMutation } from '../../services/bioService';

export function AIGenomicAssistant() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<{ answer: string; suggestions: string[] } | null>(null);
  const setMutation = useSessionStore((state) => state.setMutation);
  const setCurrentPage = useSessionStore((state) => state.setCurrentPage);

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    try {
      const res = await genomicChat(input);
      setResponse(res);
    } catch (error) {
      console.error('Chat failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSuggestion = async (code: string) => {
    setLoading(true);
    try {
      const m = await resolveMutation(code);
      setMutation(m);
      setCurrentPage('compare');
    } catch (error) {
      console.error('Resolution failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[2.5rem] p-8 shadow-sm h-full flex flex-col relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] pointer-events-none" />
      
      <div className="flex items-center gap-3 mb-8 relative z-10">
        <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600">
          <Sparkles size={20} />
        </div>
        <h3 className="text-xl font-bold text-[var(--text-primary)]">AI Genomic Assistant</h3>
      </div>

      <div className="flex-1 overflow-y-auto mb-6 pr-2 space-y-4 relative z-10 custom-scrollbar">
        {response ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-indigo-500/5 border border-indigo-500/10 p-6 rounded-3xl">
              <p className="text-sm text-slate-700 leading-relaxed italic">
                "{response.answer}"
              </p>
            </div>
            
            {response.suggestions.length > 0 && (
              <div>
                <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-bold mb-3 pl-1">Suggested Variants to Search</p>
                <div className="space-y-2">
                  {response.suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => handleSelectSuggestion(s)}
                      className="w-full flex items-center justify-between p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-2xl hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all group"
                    >
                      <span className="font-mono text-sm font-bold text-indigo-600">{s}</span>
                      <ArrowRight size={16} className="text-indigo-600 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            <button 
              onClick={() => { setResponse(null); setInput(''); }}
              className="text-xs text-indigo-600 font-bold hover:underline"
            >
              Ask another question
            </button>
          </div>
        ) : (
          <div className="h-full flex flex-col justify-center items-center text-center px-4">
            <div className="w-16 h-16 rounded-3xl bg-indigo-500/5 flex items-center justify-center text-indigo-300 mb-6">
              <Search size={32} />
            </div>
            <h4 className="text-lg font-bold text-[var(--text-primary)] mb-2">Unsure where to start?</h4>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Ask Morphie about specific genes, common cancer variants, or therapeutic targets.
            </p>
          </div>
        )}
      </div>

      <form onSubmit={handleChat} className="relative z-10">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. Which mutations drive lung cancer resistance?"
          className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-2xl py-4 pl-6 pr-14 text-[var(--text-primary)] focus:border-indigo-500 outline-none transition-all placeholder:text-[var(--text-muted)]"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-indigo-600 text-white rounded-xl hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20"
        >
          {loading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
        </button>
      </form>
    </div>
  );
}
