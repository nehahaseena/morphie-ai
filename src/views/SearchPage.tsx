import { motion } from 'motion/react';
import { UploadDropzone } from '../components/search/UploadDropzone';
import { MutationSearch } from '../components/search/MutationSearch';
import { AIGenomicAssistant } from '../components/search/AIGenomicAssistant';

export function SearchPage() {
  return (
    <div className="min-h-screen pt-24 pb-12 px-4 flex flex-col items-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h2 className="text-4xl font-bold text-[var(--text-primary)] mb-4 uppercase tracking-tight">Genomic Intelligence Center</h2>
        <p className="text-[var(--text-muted)] max-w-xl mx-auto">
          Deploy AI-driven variant identification or batch-upload clinical sequencing reports to initiate therapeutic simulation.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full max-w-[1400px]">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <AIGenomicAssistant />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <MutationSearch />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <UploadDropzone />
        </motion.div>
      </div>


      <div className="mt-12 w-full max-w-7xl bg-[#FDF4F4] border border-[#F5E1E1] p-6 rounded-3xl flex gap-6 items-start">
        <div className="p-3 rounded-2xl bg-white text-[#991B1B] border border-[#F5E1E1] shadow-sm">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <div>
          <h4 className="text-[#991B1B] font-bold mb-1 uppercase text-xs tracking-wider">Clinical Note: Data Privacy</h4>
          <p className="text-sm text-[#6A7570] leading-relaxed">
            Ensure that any uploaded file is anonymized according to HIPAA/GDPR guidelines. Morphie processes all sequencing data locally in your session; no PHI (Protected Health Information) is persisted on our servers. Sessions expire after 24 hours of inactivity.
          </p>
        </div>
      </div>
    </div>
  );
}
