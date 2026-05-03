import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSessionStore } from '../../store/useSessionStore';
import { User, X, Baby, Activity, Heart, Thermometer, ChevronRight, UserCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Comorbidity } from '../../types';

const COMORBIDITIES: Comorbidity[] = [
  'Diabetes', 'Hypertension', 'Liver Disease', 'Kidney Disease', 'Heart Disease'
];

export function PatientProfilePanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { patientProfile, setPatientProfile } = useSessionStore();

  const toggleComorbidity = (c: Comorbidity) => {
    const current = patientProfile.comorbidities;
    if (current.includes(c)) {
      setPatientProfile({ comorbidities: current.filter(item => item !== c) });
    } else {
      setPatientProfile({ comorbidities: [...current, c] });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 pointer-events-auto"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-[var(--bg-primary)] border-l border-[var(--border)] shadow-2xl z-50 p-8 flex flex-col pointer-events-auto"
          >
            <div className="flex justify-between items-center mb-10">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                  <User size={24} />
                </div>
                <h2 className="text-2xl font-bold text-[var(--text-primary)]">Patient Context</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-[var(--bg-secondary)] rounded-full transition-colors text-[var(--text-muted)]">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-10 pr-2">
              {/* Pregnancy Status */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                    <Baby size={16} /> Pregnancy Status
                  </div>
                </div>
                <div 
                  onClick={() => setPatientProfile({ isPregnant: !patientProfile.isPregnant })}
                  className={cn(
                    "p-6 rounded-2xl border cursor-pointer transition-all flex items-center justify-between",
                    patientProfile.isPregnant 
                      ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-700" 
                      : "bg-[var(--bg-secondary)] border-[var(--border)] text-[var(--text-muted)]"
                  )}
                >
                  <span className="font-bold">Active Pregnancy</span>
                  <div className={cn(
                    "w-12 h-6 rounded-full relative transition-colors",
                    patientProfile.isPregnant ? "bg-indigo-600" : "bg-gray-300 dark:bg-gray-700"
                  )}>
                    <div className={cn(
                      "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                      patientProfile.isPregnant ? "left-7" : "left-1"
                    )} />
                  </div>
                </div>
              </section>

              {/* Age Slider */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                    <Activity size={16} /> Age Assessment
                  </div>
                  <span className="text-xl font-mono font-bold text-[var(--accent)]">{patientProfile.age} Yrs</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={patientProfile.age}
                  onChange={(e) => setPatientProfile({ age: parseInt(e.target.value) })}
                  className="w-full accent-[var(--accent)] h-2 rounded-full cursor-pointer mb-4"
                />
                <div className="grid grid-cols-3 text-[10px] text-[var(--text-muted)] font-mono uppercase">
                  <span>Pediatric</span>
                  <span className="text-center">Adult</span>
                  <span className="text-right">Geriatric</span>
                </div>
              </section>

              {/* Gender Parameter */}
              <section>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-4">
                  <UserCircle size={16} /> Biological Sex
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {(['Male', 'Female', 'Other'] as const).map(g => (
                    <button
                      key={g}
                      onClick={() => setPatientProfile({ gender: g })}
                      className={cn(
                        "py-3 rounded-xl border font-bold text-sm transition-all",
                        patientProfile.gender === g 
                          ? "bg-[var(--accent)] text-white border-[var(--accent)]" 
                          : "bg-[var(--bg-secondary)] border-[var(--border)] text-[var(--text-muted)]"
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </section>

              {/* Comorbidities */}
              <section>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-4">
                  <Heart size={16} /> Comorbidities & Pathways
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {COMORBIDITIES.map(c => (
                    <button
                      key={c}
                      onClick={() => toggleComorbidity(c)}
                      className={cn(
                        "p-4 rounded-xl border text-left flex items-center justify-between transition-all group",
                        patientProfile.comorbidities.includes(c)
                          ? "bg-red-500/10 border-red-500/30 text-red-700"
                          : "bg-[var(--bg-secondary)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)]/50"
                      )}
                    >
                      <span className="font-bold text-sm">{c}</span>
                      <ChevronRight size={16} className={cn("transition-transform", patientProfile.comorbidities.includes(c) ? "rotate-90" : "")} />
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="pt-8 border-t border-[var(--border)] mt-auto">
              <button 
                onClick={onClose}
                className="w-full py-4 bg-[var(--accent)] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg"
              >
                Apply Patient Context
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
