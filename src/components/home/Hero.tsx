import { useSessionStore } from '../../store/useSessionStore';
import { motion } from 'motion/react';
import { Dna, ChevronRight, Play } from 'lucide-react';

export function Hero() {
  const setCurrentPage = useSessionStore((state) => state.setCurrentPage);

  return (
    <section className="relative min-h-[85vh] flex flex-col items-center justify-center px-4 overflow-hidden bg-gradient-to-b from-[var(--bg-primary)] to-[var(--bg-secondary)]">
      {/* Background elements */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-5 blur-[120px] pointer-events-none">
        <div className="w-[800px] h-[800px] rounded-full bg-[var(--accent)] animate-pulse" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="z-10 text-center max-w-4xl"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--card-bg)] border border-[var(--border)] shadow-sm mb-8">
          <Dna className="text-[var(--accent)] animate-spin-slow" size={20} />
          <span className="text-xs font-mono tracking-widest uppercase text-[var(--text-muted)] font-bold">
            Advanced Clinical Bioinformatics
          </span>
        </div>

        <h1 className="text-5xl md:text-8xl font-sans font-extrabold tracking-tighter text-[var(--text-primary)] mb-6 uppercase leading-[0.9]">
          MORP<span className="text-[var(--accent)]">HIE</span>
        </h1>

        <p className="text-xl md:text-2xl text-[var(--text-muted)] mb-12 max-w-2xl mx-auto leading-relaxed">
          Specialized clinical bioinformatics for <b>Leukemia</b> and <b>Ovarian Cancer</b>. Decode complex genomic drivers through high-speed AI simulation.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => setCurrentPage('search')}
            className="px-8 py-4 bg-[var(--accent)] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-xl shadow-[var(--accent)]/10 active:scale-95"
          >
            <Play size={20} fill="currentColor" />
            Begin Clinical Analysis
          </button>
          <button className="px-8 py-4 bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] rounded-2xl font-bold hover:bg-[var(--border)]/10 transition-all">
            Platform Documentation
          </button>
        </div>

        <div className="mt-16 grid grid-cols-1 sm:flex sm:flex-row items-center justify-center gap-8 md:gap-12 text-[var(--text-muted)] font-mono text-[9px] md:text-[10px] uppercase tracking-[0.2em]">
          <div className="flex flex-col items-center gap-1 md:gap-2">
            <span className="text-[var(--text-primary)] text-base md:text-lg">AlphaMissense</span>
            Integrated
          </div>
          <div className="flex flex-col items-center gap-1 md:gap-2">
            <span className="text-[var(--text-primary)] text-base md:text-lg">REAL-TIME</span>
            3D Simulation
          </div>
          <div className="flex flex-col items-center gap-1 md:gap-2">
            <span className="text-[var(--text-primary)] text-base md:text-lg">CLINICAL</span>
            Audit Ready
          </div>
        </div>
      </motion.div>
    </section>
  );
}
