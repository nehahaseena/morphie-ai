import { motion } from 'motion/react';
import { Info, AlertTriangle, Activity, Database, Microscope, FileText } from 'lucide-react';

const FEATURES = [
  {
    icon: Activity,
    title: 'Pathogenicity Heatmap',
    desc: 'AlphaMissense-powered heatmaps overlaid directly onto 3D protein structures.'
  },
  {
    icon: Database,
    title: 'Drug-Interaction Engine',
    desc: 'Physics-informed docking simulation with binding affinity (ΔG) analysis.'
  },
  {
    icon: Microscope,
    title: 'Interactive Residue Explorer',
    desc: 'Residue-level conservation scores and functional annotations from UniProt.'
  },
  {
    icon: Info,
    title: 'Morphie AI Assistant',
    desc: 'Real-time conversational clinical guidance powered by Llama-3.'
  },
  {
    icon: FileText,
    title: 'Automated Clinical Audit',
    desc: 'Exportable PDF reports combining simulation data, side-effects, and AI narrative.'
  },
  {
    icon: AlertTriangle,
    title: 'Risk Profile Analysis',
    desc: 'Statistical process control charts for long-term adverse event trending.'
  }
];

export function FeatureGrid() {
  return (
    <section className="py-12 md:py-24 px-4 md:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-16 gap-8">
        <div className="max-w-2xl">
          <h2 className="text-4xl font-sans font-bold text-[var(--text-primary)] mb-4">Precision Bioinformatics</h2>
          <p className="text-[var(--text-muted)] text-lg">
            Our platform provides MDs and clinical researchers with the highest fidelity simulation tools currently available in a clinical setting.
          </p>
        </div>
        <div className="text-right">
          <div className="text-5xl font-mono font-bold text-[var(--accent)]">99.2%</div>
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Correlation Accuracy</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map((f, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -5 }}
            className="p-8 bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl shadow-sm group hover:border-[var(--accent)]/50 transition-all"
          >
            <div className="w-12 h-12 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] mb-6 group-hover:scale-110 transition-transform">
              <f.icon size={24} />
            </div>
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">{f.title}</h3>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {f.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
